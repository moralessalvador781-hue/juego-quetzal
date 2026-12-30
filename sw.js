// Serpiente Emplumada — service worker v5
// HTML: network-first (siempre la versión nueva si hay conexión).
// Iconos/manifest: cache-first. Sin conexión abre la última versión guardada.
var CACHE = 'juego-quetzal-v5';
var ASSETS = ['./', './index.html', './manifest.webmanifest',
  './icon-192.png', './icon-512.png', './icon-maskable-512.png',
  './apple-touch-icon.png', './favicon.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); })
    .then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  var esHTML = e.request.mode === 'navigate' ||
    url.pathname === '/' || url.pathname.endsWith('/index.html');
  if (esHTML) {
    e.respondWith(fetch(e.request).then(function (res) {
      var copia = res.clone();
      caches.open(CACHE).then(function (c) { c.put('./index.html', copia); });
      return res;
    }).catch(function () {
      return caches.match('./index.html', { ignoreSearch: true });
    }));
  } else {
    e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
      return hit || fetch(e.request).then(function (res) {
        var copia = res.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copia); });
        return res;
      });
    }));
  }
});
