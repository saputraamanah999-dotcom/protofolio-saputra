/* Service worker kustom: offline shell + cache gambar + push. */
const VERSION = "v1";
const STATIC_CACHE = `static-${VERSION}`;
const RUNTIME_CACHE = `runtime-${VERSION}`;

const PRECACHE = [
  "/offline",
  "/en/offline",
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== STATIC_CACHE && k !== RUNTIME_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const isNavigation = (req) => req.mode === "navigate";
const isStaticAsset = (url) => url.pathname.startsWith("/_next/static/");
const isImage = (req, url) =>
  req.destination === "image" ||
  url.pathname.startsWith("/_next/image") ||
  url.hostname.includes("supabase.co");

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin && !url.hostname.includes("supabase.co")) return;
  // Jangan cache API & admin: selalu network
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/admin")) return;

  // Navigasi: network-first → cache → halaman offline
  if (isNavigation(request)) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone();
          caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy));
          return res;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          const offline = url.pathname.startsWith("/en") ? "/en/offline" : "/offline";
          return caches.match(offline);
        })
    );
    return;
  }

  // Aset statis & gambar: cache-first + update latar
  if (isStaticAsset(url) || isImage(request, url)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const fetched = fetch(request).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy));
          }
          return res;
        }).catch(() => cached);
        return cached || fetched;
      })
    );
  }
});

/* ─── Web push ─────────────────────────────────────────────── */
self.addEventListener("push", (event) => {
  let data = { title: "Saputra", body: "Ada kabar baru.", url: "/admin", tag: "umum" };
  try {
    if (event.data) data = { ...data, ...event.data.json() };
  } catch {}
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      tag: data.tag,
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      vibrate: [100, 50, 100],
      data: { url: data.url },
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/admin";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
      for (const w of windows) {
        if (w.url.includes(url)) return w.focus();
      }
      return self.clients.openWindow(url);
    })
  );
});
