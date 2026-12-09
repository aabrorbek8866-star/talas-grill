/* Talas Grill service worker: ilovani telefonga o'rnatish, internet yo'qda ochish va bildirishnomalar */
const CACHE = "tg-v3";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./demo/", "./demo/index.html", "./demo/manifest.webmanifest",
  "./icons/icon-192.png", "./icons/icon-512.png", "./icons/maskable-512.png", "./icons/apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* Faqat o'z saytimizdagi fayllar: avval internetdan (yangi versiya), bo'lmasa saqlangan nusxadan.
   Firebase va boshqa saytlarga so'rovlarga tegmaymiz. */
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(fetch(r).then(res => {
    if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); }
    return res;
  }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || (r.mode === "navigate" ? caches.match("./") : Response.error()))));
});
/* Bildirishnomani bossa: ochiq oynani oldinga chiqaramiz yoki ilovani ochamiz */
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "./";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    const target = new URL(url, self.location.href).href;
    const w = list.find(c => c.url.startsWith(target)) || list[0];
    return w ? w.focus() : self.clients.openWindow(url);
  }));
});
/* Push server (Cloudflare) yuborgan bildirishnoma: ilova yopiq yoki boshqa ilova ochiq bo'lsa ham chiqadi */
self.addEventListener("push", e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (er) { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || "Talas Grill", {
    body: d.body || "", tag: d.tag || "tg", renotify: true, requireInteraction: true,
    icon: "icons/icon-192.png", badge: "icons/icon-192.png", vibrate: [400, 200, 400, 200, 400], data: { url: d.url || "./" } }));
});
