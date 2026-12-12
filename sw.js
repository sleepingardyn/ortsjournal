// Ortsjournal: hält die App auch offline verfügbar
const C = 'ortsjournal-v4';
const CORE = ['./', './index.html', './config.js', './manifest.webmanifest', './icon-192.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  const keep = r => { if (r && (r.ok || r.type === 'opaque')) { const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)); } return r; };
  if (u.origin === location.origin) {
    // Neueste Version laden, offline die gespeicherte nehmen
    e.respondWith(fetch(e.request).then(keep).catch(() => caches.match(e.request, { ignoreSearch: true }).then(m => m || caches.match('./index.html'))));
  } else if (['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'].includes(u.hostname)) {
    e.respondWith(caches.match(e.request).then(m => m || fetch(e.request).then(keep)));
  }
});
