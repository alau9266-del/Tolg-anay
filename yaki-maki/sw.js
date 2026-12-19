/* YAKI MAKI offline cache: the app opens without internet once it has been opened online.
   Files are taken from the network first (so updates arrive), and from the cache when offline. */
const CACHE = 'yakimaki-v1';
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', 'index.html', 'css/app.css', 'css/winter.css', 'css/fonts.css', 'js/config.js',
    'js/i18n.js', 'js/menu.js', 'js/app.js', 'js/winter.js', 'vendor/leaflet/leaflet.js', 'vendor/leaflet/leaflet.css',
    'img/mascot-run.png', 'img/wordmark.png', 'img/icon-192.png'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // map tiles and other sites: leave alone
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html'))));
});
