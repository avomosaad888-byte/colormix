// sw.js - Service Worker بسيط للكاش
const CACHE_NAME = 'colormix-pro-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.json',
  // لو عندك أي ملفات CSS أو JS خارجية محتاج تحطها هنا
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => response || fetch(event.request))
  );
});