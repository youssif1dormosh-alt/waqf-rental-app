JavaScript
const CACHE = 'waqf-rental-v2';

const FILES = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.webmanifest'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(async cache => {
      await cache.addAll(FILES);

      const images = [
        ...Array.from({length: 7}, (_, i) =>
          `./assets/page${i + 1}.png`
        ),
        './assets/yemen-emblem.png',
        './assets/app-icon.png',
        './assets/rental-form.png'
      ];

      await Promise.allSettled(
        images.map(file =>
          cache.add(file).catch(() => {})
        )
      );
    })
  );

  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key => key !== CACHE)
          .map(key => caches.delete(key))
      )
    )
  );

  self.clients.claim();
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;

      return fetch(event.request).catch(() => {
        if (event.request.mode === 'navigate') {
          return caches.match('./index.html');
        }

        return Response.error();
      });
    })
  );
});
