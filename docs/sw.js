// MONO service worker — network first, offline fallback from cache.
// Always tries the network so new versions show up straight away.
const CACHE = 'mono-v2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith((async () => {
    try {
      const res = await fetch(new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' }));
      if (res && res.ok) { const c = await caches.open(CACHE); c.put(req.url, res.clone()).catch(() => {}); }
      return res;
    } catch (err) {
      const hit = await caches.match(req.url);
      if (hit) return hit;
      if (req.mode === 'navigate') { const idx = (await caches.match(new URL('./index.html', self.location.href).href)) || (await caches.match(new URL('./', self.location.href).href)); if (idx) return idx; }
      throw err;
    }
  })());
});
