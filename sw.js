/* Conversor de Receitas — service worker v3.0.0
   Rede primeiro: com internet, sempre pega a versão mais nova publicada;
   sem internet, usa a cópia guardada. (A v1 usava cache primeiro e
   nunca mostrava atualizações.) */
var CACHE = 'receitas-v4.0.1';
var ASSETS = ['./', './index.html', './config.js', './manifest.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './favicon-32.png', './vendor/jspdf.umd.min.js', './vendor/fonts/Lora-Regular.ttf', './vendor/fonts/Lora-Italic.ttf', './vendor/fonts/Lora-SemiBold.ttf', './vendor/fonts/instrument-serif-latin-400-normal.woff2', './vendor/fonts/instrument-serif-latin-400-italic.woff2', './vendor/fonts/inter-tight-latin-400-normal.woff2', './vendor/fonts/inter-tight-latin-500-normal.woff2', './vendor/fonts/inter-tight-latin-600-normal.woff2', './vendor/fonts/inter-tight-latin-700-normal.woff2', './vendor/fonts/inter-tight-latin-800-normal.woff2'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }));
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(e.request).then(function (hit) {
        return hit || (e.request.mode === 'navigate' ? caches.match('./index.html') : undefined);
      });
    })
  );
});
