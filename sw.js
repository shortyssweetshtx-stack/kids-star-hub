// Keeps the app working offline. Pages (index.html, pet.html) load fresh from the web first and use the
// saved copy only when offline, so an update shows at once. Pictures load from the saved copy first.
const CACHE = "star-hub-v10";
const FILES = ["./", "index.html", "pet.html", "manifest.webmanifest", "img/star-purple.png", "img/star-pink.png", "img/star-empty.png", "img/apple-touch-icon.png", "img/icon-192.png", "img/icon-512.png"];
// "reload" skips the browser's own short-term copy, so the saved files are the newest ones.
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" }))))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  const page = req.mode === "navigate" || /\.(html|webmanifest)$|\/$/.test(new URL(req.url).pathname);
  e.respondWith(caches.open(CACHE).then(async c => {
    const key = new URL(req.url); key.search = "";   // pet.html?v=3 and pet.html share 1 saved copy
    if (page) {
      try { const r = await fetch(req, { cache: "no-cache" }); if (r.ok) c.put(key.href, r.clone()); return r; }
      catch { return (await c.match(key.href)) || (await c.match("index.html")) || Response.error(); }
    }
    const hit = await c.match(req);
    const net = fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});

// Reminder notes sent by the GitHub job (see reminders/send.mjs).
self.addEventListener("push", e => {
  let d = {}; try { d = e.data.json(); } catch {}
  e.waitUntil(self.registration.showNotification(d.title || "Star hub ⭐", { body: d.body || "Time to check in!", icon: "img/icon-192.png", badge: "img/icon-192.png", tag: d.tag || "star-hub", data: { url: d.url || "./#routine" } }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || "./", self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => {
    for (const c of cs) if ("focus" in c) { c.navigate(url).catch(() => {}); return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
