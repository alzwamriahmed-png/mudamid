const CACHE_NAME = "mudamid-shell-20261224-compact-ui-speed-v1";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css?v=20261224-compact-ui-speed-v1",
  "./supabase.js",
  "./app.js?v=20261224-compact-ui-speed-v1",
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

  // Keep navigation network-first so a newly published app version is discovered promptly.
  // Versioned static assets can be served from cache immediately; the background refresh
  // keeps the offline copy current without delaying the visible page.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const isNavigation = request.mode === "navigate" || url.pathname.endsWith("/index.html");
    const isVersionedStatic = url.searchParams.has("v") &&
      /\\.(css|js|svg|png|webp|jpe?g|woff2?)$/i.test(url.pathname);
    const cacheKey = isNavigation ? "./index.html" : request;
    if (isVersionedStatic) {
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
