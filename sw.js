const PREFIX = 'kbb-servis-';
const CACHE_NAME = PREFIX + 'shell-v4';
const assets = new Set(['./icon-192.png', './icon-512.png', './manifest.json']
  .map(path => new URL(path, self.registration.scope).href));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME)
    .then(cache => cache.addAll([...assets]))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys
      .filter(key => key.startsWith(PREFIX) && key !== CACHE_NAME)
      .map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});

// Only cache static app metadata. Clinical pages and remote requests follow normal browser handling.
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || !assets.has(event.request.url)) return;
  event.respondWith(caches.open(CACHE_NAME)
    .then(cache => cache.match(event.request))
    .then(response => response || fetch(event.request)));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow(self.registration.scope));
});
