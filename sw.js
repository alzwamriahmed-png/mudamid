const CACHE_NAME = "mudamid-shell-20261222-fingerprint1";
const ASSETS = ["./","./index.html","./styles.css?v=20261222-v33","./supabase.js","./app.js?v=20261222-v64","./manifest.webmanifest?v=20261222-fingerprint","./assets/mudamid-icon.svg?v=20261222-fingerprint","./test-lab.js?v=20261222-v49"];

// السماح لزر التحديث بتفعيل النسخة المنتظرة فعلياً.
self.addEventListener("message", event => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    event.waitUntil(self.skipWaiting());
  }
});

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // اجلب أحدث نسخة من الشبكة عند تثبيت العامل الجديد، مع إبقاء الملفات التي تعذر جلبها اختيارية.
    await Promise.allSettled(ASSETS.map(async asset => {
      const request = new Request(asset, { cache: "reload" });
      const response = await fetch(request);
      if (response && response.ok) await cache.put(request, response);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key.startsWith("mudamid-") && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const refreshFromNetwork = fetch(request).then(async response => {
    if (response && response.ok) {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(request, response.clone());
    }
    return response;
  });

  event.waitUntil(refreshFromNetwork.then(() => undefined).catch(() => undefined));
  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    try {
      return await refreshFromNetwork;
    } catch (error) {
      if (request.mode === "navigate") {
        const fallback = await caches.match("./index.html");
        if (fallback) return fallback;
      }
      return new Response("لا يوجد اتصال بالإنترنت حالياً.", {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8" }
      });
    }
  })());
});