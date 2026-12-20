// Change ce numéro à chaque mise à jour de l'appli pour que les téléphones la rechargent.
const CACHE = 'des-cartes-v10';
const FILES = [
  './', './index.html', './manifest.webmanifest', './fonts/fonts.css',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png', './js/app.js', './js/dice3d.js', './js/tarot.js', './qr-code.png', './lib/vendor.js',
  "./fonts/AlegreyaSans-400-latin-ext.woff2",  "./fonts/AlegreyaSans-400-latin.woff2",  "./fonts/AlegreyaSans-500-latin-ext.woff2",  "./fonts/AlegreyaSans-500-latin.woff2",  "./fonts/AlegreyaSans-500i-latin-ext.woff2",  "./fonts/AlegreyaSans-500i-latin.woff2",  "./fonts/AlegreyaSans-700-latin-ext.woff2",  "./fonts/AlegreyaSans-700-latin.woff2",  "./fonts/AlegreyaSans-700i-latin-ext.woff2",  "./fonts/AlegreyaSans-700i-latin.woff2",  "./fonts/AlegreyaSans-800-latin-ext.woff2",  "./fonts/AlegreyaSans-800-latin.woff2",  "./fonts/Cinzel-600-latin-ext.woff2",  "./fonts/Cinzel-600-latin.woff2",  "./fonts/Cinzel-700-latin-ext.woff2",  "./fonts/Cinzel-700-latin.woff2",
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(r => r || fetch(e.request).then(res => {
    if (res.ok && new URL(e.request.url).origin === location.origin) {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy));
    }
    return res;
  }).catch(() => caches.match('./index.html'))));
});
