const CACHE_NAME = "mudamid-shell-20261223-awards-compact-v6";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css?v=20261223-awards-compact-v6",
  "./supabase.js",
  "./app.js?v=20261223-awards-compact-v6",
  "./manifest.webmanifest?v=20261223-managerpanel2",
  "./assets/apple-touch-icon.png?v=20261223-managerpanel2",
  "./assets/mudamid-icon.svg?v=20261223-managerpanel2",
  "./test-lab.js?v=20261223-v50"
];

self.addEventListener("message", event => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    event.waitUntil(self.skipWaiting());
  }
});

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(ASSETS);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys.filter(key => key.startsWith("mudamid-") && key !== CACHE_NAME)
        .map(key => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Always revalidate HTML navigations so installed iOS apps don't stay on an old shell.
  if (request.mode === "navigate" || url.pathname.endsWith("/index.html")) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const response = await fetch(request, { cache: "no-store" });
        if (response && response.ok) await cache.put("./index.html", response.clone());
        return response;
      } catch (error) {
        return (await cache.match(request)) || (await cache.match("./index.html")) ||
          new Response("لا يوجد اتصال بالإنترنت حالياً.", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8" }
          });
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response && response.ok) await cache.put(request, response.clone());
      return response;
    } catch (error) {
      return new Response("لا يوجد اتصال بالإنترنت حالياً.", {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8" }
      });
    }
  })());
});
