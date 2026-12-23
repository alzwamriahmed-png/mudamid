const CACHE_NAME = "mudamid-shell-20261224-review-all-outcomes-employee-directory-v3";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css?v=20261224-review-all-outcomes-employee-directory-v3",
  "./supabase.js",
  "./app.js?v=20261224-review-all-outcomes-employee-directory-v3",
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

  // Network-first for every same-origin app resource. This prevents future JS/CSS
  // releases from remaining stale in an installed iOS PWA even if a query version
  // was not manually changed. Cache is only the offline fallback.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cacheKey = request.mode === "navigate" || url.pathname.endsWith("/index.html")
      ? "./index.html"
      : request;
    try {
      const response = await fetch(request, { cache: "no-store" });
      if (response && response.ok) await cache.put(cacheKey, response.clone());
      return response;
    } catch (error) {
      const cached = await cache.match(cacheKey);
      return cached || new Response("لا يوجد اتصال بالإنترنت حالياً.", {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8" }
      });
    }
  })());
});
