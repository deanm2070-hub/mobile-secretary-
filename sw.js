const CACHE = 'mobile-secretary-v9';
const ASSETS = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
// 網路優先，離線時用快取
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => {
    const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request)));
});
// 點通知時打開 App
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) if ('focus' in c) return c.focus();
    return self.clients.openWindow('./');
  }));
});
// 由頁面通知未完成數量，Service Worker 也設定一次主畫面圖示數字（iOS 上比較穩定）
self.addEventListener('message', e => {
  const d = e.data || {};
  if (d.type !== 'badge' || !self.navigator || !self.navigator.setAppBadge) return;
  const job = d.count ? self.navigator.setAppBadge(d.count) : self.navigator.clearAppBadge();
  if (e.waitUntil) e.waitUntil(Promise.resolve(job).catch(() => {}));
});
