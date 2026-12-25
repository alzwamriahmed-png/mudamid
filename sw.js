const CACHE_NAME = "mudamid-shell-20261225-responsive-sections-v1";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css?v=20261225-responsive-sections-v1",
  "./supabase.js",
  "./app.js?v=20261225-responsive-sections-v1",
  "./ejada.js?v=20261225-responsive-sections-v1",
  "./manifest.webmanifest?v=20261225-login-green-v1",
  "./assets/apple-touch-icon.png?v=20261225-login-green-v1",
  "./assets/mudamid-icon.svg?v=20261225-login-green-v1"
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

  // Serve the app shell and static assets immediately from cache, then refresh them
  // in the background. This removes network latency from repeat launches.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const isNavigation = request.mode === "navigate" || url.pathname.endsWith("/index.html");
    const isCacheableStatic = (url.searchParams.has("v") &&
      /\.(css|js|svg|png|webp|jpe?g|woff2?)$/i.test(url.pathname)) ||
      /\/supabase\.js$/i.test(url.pathname);
    const cacheKey = isNavigation ? "./index.html" : request;

    if (isNavigation || isCacheableStatic) {
      const cached = await cache.match(cacheKey);
      const refresh = fetch(request, { cache: "no-store" }).then(async response => {
        if (response && response.ok) await cache.put(cacheKey, response.clone());
        return response;
      });
      if (cached) {
        event.waitUntil(refresh.catch(() => {}));
        return cached;
      }
      try { return await refresh; }
      catch (error) {
        return new Response("تعذر تحميل أحد ملفات التطبيق. تحقق من الاتصال.", {
          status: 503,
          headers: { "Content-Type": "text/plain; charset=utf-8" }
        });
      }
    }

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
