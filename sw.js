const CACHE_NAME = 'nukhbe-gh-pages-v2';
const PRECACHE_ASSETS = [
  './index.html',
  './assets/css/tailwind.css',
  './assets/css/app.css',
  './assets/fonts/Vazirmatn-Variable.woff2',
  './assets/js/app.js',
  './icon.svg',
  './pwa-192x192.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.pathname.endsWith('api.php') || url.pathname.endsWith('install.php') || url.pathname.endsWith('dashboard.html') || url.pathname.endsWith('article.html') || url.pathname.endsWith('certificate.html') || url.pathname.endsWith('sitemap.php')) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && url.origin === self.location.origin) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
