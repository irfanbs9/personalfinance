/* Lets the finance app open without internet. Keep this file next to the app. */
const CACHE = "pf-offline-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  if(e.request.mode !== "navigate") return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(e.request, {ignoreSearch:true});
    const ctl = new AbortController(), t = saved ? setTimeout(() => ctl.abort(), 4000) : 0;
    try{
      /* newest copy first, so updates you upload still arrive */
      const res = await fetch(e.request.url, {cache:"no-cache", signal:ctl.signal, credentials:"same-origin"});
      if(res.ok && !res.redirected){ if(saved) await cache.put(e.request.url.split("?")[0], res.clone()); return res; }
      if(res.redirected) return Response.redirect(res.url, 302);
      return saved || res;
    }catch(err){ if(saved) return saved; throw err; }
    finally{ clearTimeout(t); }
  })());
});
