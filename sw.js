const CACHE_NAME = 'prism-shell-v2';
const RUNTIME_CACHE = 'prism-runtime-v2';
const SHELL = [
  './',
  './index.html',
  './src/styles.css',
  './src/main.js',
  './src/motion-shake.js',
  './src/sound.js',
  './src/cards-config.js',
  './src/backgrounds-config.js',
  './src/pixel-snow.js',
  './src/onepiece-cards.js',
  './src/onepiece-packs.js',
  './assets/brand/onepiece-logo-mobile.png',
  './assets/brand/onepiece-favicon-128.png',
  './assets/packaging/ALL-01-mobile.jpg',
];

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  await Promise.all(keys.slice(0, keys.length - maxEntries).map((key) => cache.delete(key)));
}

async function staleWhileRevalidate(request, cacheName = CACHE_NAME, maxEntries = 0) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then(async (response) => {
      if (response.ok) {
        await cache.put(request, response.clone());
        if (maxEntries > 0) await trimCache(cacheName, maxEntries);
      }
      return response;
    })
    .catch(() => null);
  return cached || (await network) || fetch(request);
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(SHELL.map((url) => cache.add(url))),
    ),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME && key !== RUNTIME_CACHE)
          .map((key) => caches.delete(key)),
      ),
    ),
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(async () => (await caches.match(request)) || caches.match('./index.html')),
    );
    return;
  }

  if (url.pathname.includes('/assets/')) {
    if (/\.(mp3|wav|ogg)$/i.test(url.pathname)) return;
    event.respondWith(staleWhileRevalidate(request, RUNTIME_CACHE, 80));
    return;
  }

  if (url.pathname.includes('/src/')) {
    event.respondWith(staleWhileRevalidate(request));
  }
});
