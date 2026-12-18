// Lets the hosted app open offline. Newest copy is used whenever there is internet.
const CACHE = "pf-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const req = e.request;
  if(req.method !== "GET") return;
  const url = new URL(req.url);
  const own = url.origin === self.location.origin;
  if(!own && url.hostname !== "cdn.jsdelivr.net") return; // live rates are never cached
  e.respondWith(fetch(req).then(res => {
    if(res.ok){ const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, {ignoreSearch:own}).then(hit => hit || Response.error())));
});
