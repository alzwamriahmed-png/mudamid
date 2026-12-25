const CACHE_NAME = "mudamid-shell-20261225-ejada-no-indicator-weight-v1";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css?v=20261225-ejada-no-indicator-weight-v1",
  "./supabase.js",
  "./app.js?v=20261225-ejada-no-indicator-weight-v1",
  "./ejada.js?v=20261225-ejada-no-indicator-weight-v1",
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

  const isNavigation = request.mode === "navigate" || url.pathname.endsWith("/index.html");
  const isVersionedAsset = url.searchParams.has("v") &&
    /\.(css|js|svg|png|webp|jpe?g|woff2?)$/i.test(url.pathname);
  const isSupabaseClient = /\/supabase\.js$/i.test(url.pathname);
  const cacheKey = isNavigation ? "./index.html" : request;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(cacheKey);

    // Always request the HTML shell and the unversioned client library from the
    // network first, so installed PWAs do not reopen yesterday's interface.
    if (isNavigation || isSupabaseClient) {
      try {
        const fresh = await fetch(request, { cache: "no-store" });
        if (fresh && fresh.ok) await cache.put(cacheKey, fresh.clone());
        return fresh;
      } catch (error) {
        if (cached) return cached;
        return new Response("تعذر تحميل التطبيق. تحقق من الاتصال بالإنترنت.", {
          status: 503,
          headers: { "Content-Type": "text/plain; charset=utf-8" }
        });
      }
    }

    // Versioned assets are immutable per release: use their exact cache key.
    if (isVersionedAsset && cached) return cached;
    try {
      const fresh = await fetch(request, { cache: "no-store" });
      if (fresh && fresh.ok) await cache.put(cacheKey, fresh.clone());
      return fresh;
    } catch (error) {
      return cached || new Response("لا يوجد اتصال بالإنترنت حالياً.", {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8" }
      });
    }
  })());
});
