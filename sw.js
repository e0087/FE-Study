const CACHE_PREFIX = 'fe-study-shell-';
const CACHE_VERSION = 'v13';
const CACHE_NAME = `${CACHE_PREFIX}${CACHE_VERSION}`;
const APP_FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './styles/app.css',
  './src/app.js',
  './src/db.js',
  './src/questions.js',
  './src/backup.js',
  './data/public/2026-r08-fe-a.json',
  './data/public/2026-r08-fe-b.json',
  './data/public/2025-r07-fe-a.json',
  './data/public/2025-r07-fe-b.json',
  './data/public/2024-r06-fe-a.json',
  './data/public/2024-r06-fe-a/q01-table.png',
  './data/public/2024-r06-fe-a/q01-option-a.png',
  './data/public/2024-r06-fe-a/q01-option-b.png',
  './data/public/2024-r06-fe-a/q01-option-c.png',
  './data/public/2024-r06-fe-a/q01-option-d.png',
  './data/public/2024-r06-fe-a/q03-architecture.png',
  './data/public/2024-r06-fe-a/q03-access-times.png',
  './data/public/2024-r06-fe-a/q13-arrow-diagram.png',
  './data/public/2024-r06-fe-a/q19-scatter-plot.png',
  './data/public/2025-r07-fe-a/q03-tree.png',
  './data/public/2025-r07-fe-a/q14-network.png',
  './data/public/2026-r08-fe-a/q06-circuit.png',
  './data/public/2026-r08-fe-a/q06-choice-a.png',
  './data/public/2026-r08-fe-a/q06-choice-b.png',
  './data/public/2026-r08-fe-a/q06-choice-c.png',
  './data/public/2026-r08-fe-a/q06-choice-d.png',
  './icons/icon.svg',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const base = self.registration.scope;
    await cache.addAll(APP_FILES.map(path => new URL(path, base).toString()));
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        const cache = await caches.open(CACHE_NAME);
        await cache.put(new URL('./index.html', self.registration.scope), response.clone());
        return response;
      } catch {
        return (await caches.match(new URL('./index.html', self.registration.scope))) || Response.error();
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok && url.origin === self.location.origin) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(request, response.clone());
      }
      return response;
    } catch {
      return Response.error();
    }
  })());
});
