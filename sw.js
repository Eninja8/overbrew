// Newest version when online, saved copy when not.
const CACHE = 'overbrew-4.16.1-8392dc3';
const FILES = ['./', 'index.html', 'app.js', 'manifest.webmanifest', 'icon-192-63e45a7d.png', 'icon-512-da7fccc0.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('overbrew-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('version.json')) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), saved = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok && !u.searchParams.has('code') && !u.searchParams.has('friend')) c.put(e.request, r.clone()); return r; });
    net.catch(() => {});
    if (!saved) return net;
    // do not leave anyone waiting on a bad connection
    return Promise.race([net, new Promise(r => setTimeout(() => r(saved), 3000))]).catch(() => saved);
  })());
});
