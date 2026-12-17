const C = 'rilievo-v1';
const FILES = ['./', './index.html', './manifest.webmanifest', './jszip.min.js',
               './icon-192.png', './icon-512.png', './icon-maskable.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting()).catch(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== C).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(C);
    try {
      const r = await fetch(req);
      if (r && r.ok) { try { await c.put(req, r.clone()); } catch(err){} }
      return r;
    } catch(err){
      const m = await c.match(req) || await c.match('./index.html');
      if (m) return m;
      throw err;
    }
  })());
});
