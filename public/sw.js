/* OTAKA Service Worker — Smart Caching & Mobile Push Support */
const SW_VERSION = "otaka-v1.1.0";
const SHELL_CACHE = `${SW_VERSION}-shell`;
const ASSETS_CACHE = `${SW_VERSION}-assets`;
const MEDIA_CACHE = `${SW_VERSION}-media`;
const MAX_MEDIA_ITEMS = 120;

const PRECACHE_URLS = [
  "/manifest.webmanifest",
  "/icon.svg",
  "/pwa-192x192.png",
  "/pwa-512x512.png",
  "/pwa-maskable-512x512.png",
  "/apple-touch-icon.png",
  "/dragon-enso-dark.webp",
  "/dragon-enso-light.webp",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .catch(() => undefined)
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => !k.startsWith(SW_VERSION)).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

async function trimCache(cacheName, maxItems) {
  try {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    if (keys.length > maxItems) {
      const toDelete = keys.slice(0, keys.length - maxItems);
      await Promise.all(toDelete.map((req) => cache.delete(req)));
    }
  } catch {
    /* ignore cache trim errors */
  }
}

function isMediaOrFontRequest(url, request) {
  if (request.destination === "image" || request.destination === "font") return true;
  return (
    url.hostname.includes("anilist.co") ||
    url.hostname.includes("myanimelist.net") ||
    url.hostname.includes("fonts.googleapis.com") ||
    url.hostname.includes("fonts.gstatic.com")
  );
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.protocol !== "http:" && url.protocol !== "https:") return;

  // Never intercept API endpoints, Supabase realtime/auth, or server functions
  if (
    url.pathname.startsWith("/api/") ||
    url.pathname.startsWith("/_server") ||
    url.hostname.includes("supabase.co") ||
    url.hostname === "graphql.anilist.co"
  ) {
    return;
  }

  // Immutable Vite hashed assets -> Cache-First
  if (url.origin === self.location.origin && url.pathname.startsWith("/assets/")) {
    event.respondWith(
      caches.open(ASSETS_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        const fresh = await fetch(request);
        if (fresh && fresh.ok) {
          cache.put(request, fresh.clone()).catch(() => undefined);
        }
        return fresh;
      }),
    );
    return;
  }

  // Static app shell icons / manifest -> Cache-First with background refresh
  if (url.origin === self.location.origin && PRECACHE_URLS.includes(url.pathname)) {
    event.respondWith(
      caches.open(SHELL_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const net = fetch(request)
          .then((res) => {
            if (res && res.ok) cache.put(request, res.clone()).catch(() => undefined);
            return res;
          })
          .catch(() => undefined);
        return cached || (await net);
      }),
    );
    return;
  }

  // Images & Fonts -> Stale-While-Revalidate (bounded cache)
  if (isMediaOrFontRequest(url, request)) {
    event.respondWith(
      caches.open(MEDIA_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const netPromise = fetch(request)
          .then((res) => {
            if (res && (res.ok || res.type === "opaque")) {
              cache
                .put(request, res.clone())
                .then(() => trimCache(MEDIA_CACHE, MAX_MEDIA_ITEMS))
                .catch(() => undefined);
            }
            return res;
          })
          .catch(() => undefined);
        return cached || (await netPromise);
      }),
    );
    return;
  }

  // HTML Navigation -> Network-First with graceful offline fallback
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => {
        const cache = await caches.open(SHELL_CACHE);
        const cachedPage = await cache.match(request);
        if (cachedPage) return cachedPage;
        return new Response(
          `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>OTAKA — دون اتصال</title>
<style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#090c18;color:#f8fafc;font-family:system-ui,sans-serif;text-align:center;padding:24px}
.box{max-width:340px;padding:28px 22px;border-radius:20px;background:rgba(15,21,42,.92);border:1px solid rgba(78,205,196,.25)}
h1{margin:0 0 8px;font-size:1.3rem;color:#4ecdc4}
p{margin:0 0 18px;font-size:.9rem;color:#cbd5e1;line-height:1.6}
button{padding:10px 22px;border:none;border-radius:12px;background:linear-gradient(135deg,#4ecdc4,#2d8a84);color:#08121a;font-weight:800;font-size:.9rem;cursor:pointer}
</style>
</head>
<body>
<div class="box">
  <h1>OTAKA — لا يوجد اتصال</h1>
  <p>تحقق من اتصال الإنترنت ثم أعد المحاولة للمتابعة في المجتمع والأنمي.</p>
  <button onclick="location.reload()">إعادة المحاولة</button>
</div>
</body>
</html>`,
          {
            status: 503,
            headers: { "Content-Type": "text/html; charset=utf-8" },
          },
        );
      }),
    );
  }
});

/* Mobile Push Notifications */
self.addEventListener("push", (event) => {
  let payload = {
    title: "OTAKA",
    body: "لديك إشعار جديد في مجتمع الأنمي.",
    url: "/dashboard",
  };
  try {
    if (event.data) {
      const data = event.data.json();
      payload = {
        title: data.title || payload.title,
        body: data.body || payload.body,
        url: data.url || payload.url,
      };
    }
  } catch {
    const txt = event.data ? event.data.text() : "";
    if (txt) payload.body = txt;
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: "/pwa-192x192.png",
      badge: "/pwa-192x192.png",
      dir: "rtl",
      lang: "ar",
      data: { url: payload.url },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || "/dashboard";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ("focus" in client) {
          client.focus();
          if ("navigate" in client && client.url !== targetUrl) {
            return client.navigate(targetUrl);
          }
          return client;
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    }),
  );
});
