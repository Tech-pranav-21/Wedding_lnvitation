const CACHE_VERSION = 'neha-vikram-wedding-v7';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/css/styles.css',
  './assets/js/i18n.js',
  './assets/js/main.js',
  './assets/icons/favicon.svg',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/apple-touch-icon.png',
  './assets/icons/invite-qr.svg',
  './assets/icons/invite-qr.png',
  './assets/icons/opening/corner-filigree.svg',
  './assets/images/couple-1-500.webp',
  './assets/images/couple-2-500.webp',
  './assets/images/shiva-parvati-poster.jpg',
  './assets/images/og-preview.png',
  './assets/calendar/neha-vikram-wedding.ics'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then(cache => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(k => k.startsWith('neha-vikram-wedding-') && k !== CACHE_VERSION)
          .map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Bypass video files and HTTP Range requests so streaming works reliably
  // without precaching or bloating offline storage.
  if (req.headers.has('range') || url.pathname.includes('/assets/videos/') || /\.(mp4|webm|ogg)$/i.test(url.pathname)) {
    return;
  }

  // Network-first for HTML navigations so deployments update immediately online.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(res => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then(cache => cache.put('./index.html', copy));
          }
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Stale-while-revalidate for local static assets.
  event.respondWith(
    caches.match(req).then(cached => {
      const fresh = fetch(req)
        .then(res => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then(cache => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || fresh;
    })
  );
});
