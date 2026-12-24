// Uygulamayı çevrimdışı açılabilir yapar. Sadece uygulama dosyaları önbelleğe alınır;
// Fiyat listesi (veri/, api/) önbelleğe alınmaz; telefon onu kendi deposunda saklar.
const C = 'barkodmatik-v14';
const LOCAL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './icon.svg'];
const CDN = ['https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js',
  'https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js'];
const FILES = [...LOCAL, ...CDN];
const isApp = u => (u.origin === location.origin && !/\/(api|veri)\//.test(u.pathname)) || FILES.includes(u.href);
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => Promise.all([c.addAll(LOCAL), ...CDN.map(u => c.add(u).catch(() => {}))])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !isApp(u)) return;
  // Önce ağ (yeni sürüm gelsin), internet yoksa önbellek
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(e.request, cp)); }
    return res;
  }).catch(() => caches.match(e.request, {ignoreSearch: true})));
});
