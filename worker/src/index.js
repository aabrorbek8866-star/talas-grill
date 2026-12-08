/* Talas Grill push serveri (Cloudflare Worker + Durable Object).
   Telefonlar obunasini saqlaydi va ilova yopiq bo'lsa ham bildirishnoma yuboradi:
   - xabar, buyurtma, so'rov kelganda (darhol)
   - tandir taymeri: 10 va 5 daqiqa qolganda va vaqt tugaganda (rejalashtirilgan) */
import { makeVapidKeys, sendPush } from "./webpush.js";
import { verifyIdToken } from "./auth.js";

const ROLES = ["admin", "kassir", "oshpaz", "omborchi", "direktor"];
const clip = (s, n) => String(s ?? "").slice(0, n);

function cors(req, env) {
  const o = req.headers.get("Origin") || "";
  const ok = (env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim()).filter(Boolean);
  return { "Access-Control-Allow-Origin": ok.includes(o) ? o : ok[0] || "*", "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Authorization,Content-Type", "Access-Control-Max-Age": "86400", Vary: "Origin" };
}
const json = (d, h, status = 200) => new Response(JSON.stringify(d), { status, headers: { ...h, "Content-Type": "application/json" } });

export default {
  async fetch(req, env) {
    const h = cors(req, env); const url = new URL(req.url);
    if (req.method === "OPTIONS") return new Response(null, { headers: h });
    const hub = env.HUB.get(env.HUB.idFromName("hub"));
    if (url.pathname === "/" ) return json({ ok: true, service: "talas-grill-push" }, h);
    if (url.pathname === "/vapid") return json(await (await hub.fetch("https://hub/vapid")).json(), h);
    let who;
    try { const p = await verifyIdToken((req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""), env.FIREBASE_PROJECT);
      who = String(p.email || "").split("@")[0]; if (!ROLES.includes(who) || !String(p.email).endsWith("@" + env.EMAIL_DOMAIN)) throw new Error("role"); }
    catch (e) { return json({ error: "auth" }, h, 401); }
    if (req.method !== "POST") return json({ error: "method" }, h, 405);
    const body = await req.text(); if (body.length > 8000) return json({ error: "size" }, h, 413);
    const r = await hub.fetch("https://hub" + url.pathname, { method: "POST", body, headers: { "X-Role": who } });
    return new Response(r.body, { status: r.status, headers: { ...h, "Content-Type": "application/json" } });
  },
};

export class Hub {
  constructor(ctx, env) { this.ctx = ctx; this.env = env; this.st = ctx.storage; }
  async vapid() { let v = await this.st.get("vapid"); if (!v) { v = await makeVapidKeys(); await this.st.put("vapid", v); } return v; }
  async subsFor(to, from) {
    const m = await this.st.list({ prefix: "sub:" }); const out = [];
    for (const [k, v] of m) if (to === "all" ? v.role !== from : v.role === to) out.push([k, v]);
    return out;
  }
  async deliver(to, from, data, ttl) {
    const v = await this.vapid(); let sent = 0;
    for (const [k, s] of await this.subsFor(to, from)) {
      try { const code = await sendPush(s.sub, data, v, this.env.VAPID_SUBJECT, ttl); if (code === 404 || code === 410) await this.st.delete(k); else if (code < 300) sent++; }
      catch (e) { console.log("push err", e && e.message); }
    }
    return sent;
  }
  async rearm() {
    const jobs = await this.st.list({ prefix: "job:" }); let next = Infinity;
    for (const [, j] of jobs) next = Math.min(next, j.at);
    if (next < Infinity) await this.st.setAlarm(Math.max(Date.now() + 500, next)); else await this.st.deleteAlarm();
  }
  async alarm() {
    const jobs = await this.st.list({ prefix: "job:" }); const now = Date.now() + 1500;
    for (const [k, j] of jobs) if (j.at <= now) { await this.st.delete(k); if (j.at > Date.now() - 15 * 60e3) await this.deliver(j.to, null, j.data, 600); }
    await this.rearm();
  }
  async fetch(req) {
    const p = new URL(req.url).pathname;
    if (p === "/vapid") return Response.json({ publicKey: (await this.vapid()).publicKey });
    const role = req.headers.get("X-Role"); let b = {}; try { b = await req.json(); } catch (e) {}
    const msg = d => ({ title: clip(d.title, 120), body: clip(d.body, 400), tag: clip(d.tag, 80) || "tg", url: clip(d.url, 300) || "./" });
    if (p === "/subscribe") {
      const s = b.sub; if (!s || !(this.env.ALLOW_HTTP ? /^https?:\/\// : /^https:\/\//).test(s.endpoint || "") || !s.keys || !s.keys.p256dh || !s.keys.auth) return Response.json({ error: "sub" }, { status: 400 });
      const id = "sub:" + [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s.endpoint)))].slice(0, 12).map(x => x.toString(16).padStart(2, "0")).join("");
      await this.st.put(id, { role, sub: { endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } }, at: Date.now() });
      return Response.json({ ok: true });
    }
    if (p === "/unsubscribe") {
      const m = await this.st.list({ prefix: "sub:" }); for (const [k, v] of m) if (v.sub.endpoint === b.endpoint) await this.st.delete(k);
      return Response.json({ ok: true });
    }
    if (p === "/notify") {
      if (!(ROLES.includes(b.to) || b.to === "all")) return Response.json({ error: "to" }, { status: 400 });
      return Response.json({ sent: await this.deliver(b.to, role, msg(b), 3600) });
    }
    if (p === "/schedule") {
      /* {jobs:[{id, at, to, title, body, tag}]} — tandir taymeri */
      const list = Array.isArray(b.jobs) ? b.jobs.slice(0, 10) : [];
      for (const j of list) {
        const at = Number(j.at); if (!(ROLES.includes(j.to) && at > Date.now() - 60e3 && at < Date.now() + 12 * 3600e3)) continue;
        await this.st.put("job:" + clip(j.id, 60), { at, to: j.to, data: msg(j) });
      }
      await this.rearm(); return Response.json({ ok: true, n: list.length });
    }
    if (p === "/cancel") {
      const pre = "job:" + clip(b.prefix, 60); if (pre.length < 7) return Response.json({ error: "prefix" }, { status: 400 });
      const m = await this.st.list({ prefix: pre }); for (const k of m.keys()) await this.st.delete(k);
      await this.rearm(); return Response.json({ ok: true });
    }
    return Response.json({ error: "path" }, { status: 404 });
  }
}
