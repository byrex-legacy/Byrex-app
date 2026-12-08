// BYREX service worker: opens fast and keeps working on weak or no internet.
// App files and data: try the network first (max 3 s), fall back to the last saved copy.
const CACHE = 'byrex-v2';
const SHELL = ['./', 'index.html', 'app.js', 'config.js', 'manifest.json', 'logo.png', 'icon-192.png',
  'kufi-400.woff2', 'kufi-600.woff2', 'kufi-700.woff2', 'data.json', 'world.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

function keyFor(req) {
  // data files carry a ?v= cache-buster; store them under one key
  const u = new URL(req.url);
  u.searchParams.delete('v');
  return u.toString();
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  const same = u.origin === location.origin;
  const raw = u.hostname === 'raw.githubusercontent.com';
  if (!same && !raw) return; // TradingView, fonts etc. go straight to the network

  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const key = req.mode === 'navigate' ? 'index.html' : keyFor(req);
    try {
      const res = await Promise.race([
        fetch(req),
        new Promise((_, no) => setTimeout(() => no(new Error('slow')), 3000))
      ]);
      if (res && res.ok) cache.put(key, res.clone());
      return res;
    } catch (err) {
      const hit = await cache.match(key) || (same ? await cache.match(req, { ignoreSearch: true }) : null);
      if (hit) return hit;
      return fetch(req);
    }
  })());
});

// Notifications: the push carries no text; ask the server what to show (same text for everyone).
self.addEventListener('push', e => {
  e.waitUntil((async () => {
    let m = null;
    try { m = (await (await fetch('/api/push/latest', { cache: 'no-store' })).json()).m; } catch (err) {}
    const title = (m && m.title) || 'BYREX';
    return self.registration.showNotification(title, {
      body: (m && m.body) || 'شتێکی نوێ لە ئەپەکە هەیە',
      icon: 'icon-192.png', badge: 'icon-192.png', tag: (m && m.id) || 'byrex', dir: 'rtl', lang: 'ckb',
      data: { url: (m && m.url) || '#inbox' }
    });
  })());
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL('./' + ((e.notification.data && e.notification.data.url) || '#inbox'), self.registration.scope).href;
  e.waitUntil((async () => {
    const all = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) { if ('focus' in c) { await c.focus(); if ('navigate' in c) c.navigate(url); return; } }
    return clients.openWindow(url);
  })());
});
