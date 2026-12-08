/* Firebase ID tokenini tekshirish (RS256, Google kalitlari) */
import { unb64u } from "./webpush.js";
const JWK_URL = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
let jwks = null, jwksAt = 0;
async function keys() {
  if (!jwks || Date.now() - jwksAt > 3600e3) { jwks = (await (await fetch(JWK_URL)).json()).keys; jwksAt = Date.now(); }
  return jwks;
}
export async function verifyIdToken(tok, projectId) {
  const [h, p, s] = String(tok || "").split("."); if (!s) throw new Error("token");
  const head = JSON.parse(new TextDecoder().decode(unb64u(h))), pl = JSON.parse(new TextDecoder().decode(unb64u(p)));
  if (head.alg !== "RS256") throw new Error("alg");
  const jwk = (await keys()).find(k => k.kid === head.kid); if (!jwk) throw new Error("kid");
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, unb64u(s), new TextEncoder().encode(h + "." + p));
  const now = Date.now() / 1000;
  if (!ok || pl.aud !== projectId || pl.iss !== "https://securetoken.google.com/" + projectId || pl.exp < now || pl.iat > now + 300) throw new Error("invalid");
  return pl;
}
