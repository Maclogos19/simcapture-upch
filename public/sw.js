self.addEventListener("install", (e) => {
  // @ts-ignore
  e.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (e) => {
  // @ts-ignore
  e.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (e) => {
  // @ts-ignore
  e.respondWith(
    // @ts-ignore
    fetch(e.request).catch(() => {
      // @ts-ignore
      return caches.match(e.request);
    })
  );
});
