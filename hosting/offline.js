// The release writer adds buildId and urls for this exact static build.
/* global buildId, urls, clients */
const prefix = "devkit-static-";
const current = prefix + buildId;
self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(current);
      await cache.addAll(urls.map((path) => new Request(path, { cache: "reload" })));
      await self.skipWaiting();
    })(),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      await Promise.all(
        (await caches.keys())
          .filter((key) => key.startsWith(prefix) && key !== current)
          .map((key) => caches.delete(key)),
      );
      await clients.claim();
    })(),
  );
});
self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  const navigation = req.mode === "navigate" && (url.pathname === "/" || url.pathname === "/index.html");
  if (!navigation && !urls.includes(url.pathname)) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(current);
      if (navigation) {
        try {
          return await fetch(req);
        } catch {
          return (await cache.match("/")) || Response.error();
        }
      }
      return (await cache.match(url.pathname)) || fetch(req);
    })(),
  );
});
