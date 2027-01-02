// BYREX service worker: opens fast and keeps working on weak or no internet.
// App files and data: try the network first (max 3 s), fall back to the last saved copy.
const CACHE = 'byrex-v19';
const SHELL = ['./', 'index.html', 'app.js', 'app.css', 'config.js', 'manifest.json', 'logo-g.png', 'icon-192-g.png',
  'px-400.woff2','px-500.woff2','px-600.woff2','in-500.woff2','in-600.woff2','in-700.woff2','img/m/xau.svg','img/m/xag.svg','img/m/btc.svg','px-700.woff2','pf-600.woff2','pf-700.woff2','cz-700.woff2','img/gx-bull.webp','img/gx-bull-a.webp','img/gx-silver.webp','img/gx-usd.webp','img/gx-btc.webp','img/gx-nas.webp','img/gx-bars.webp','img/gx-trophy.webp','img/gx-ticker.webp','img/ic-s-course.webp','img/ic-s-chat.webp','img/ic-s-bell.webp','img/ic-c-intro.webp','img/ic-c-risk.webp','img/ic-c-psy.webp','img/ic-c-fund.webp','img/ic-c-ict.webp','img/th-usd.webp','img/th-silver.webp','img/th-btc.webp','img/th-gold.webp', 'img/rg-stand.webp', 'img/rg-wave.webp', 'img/rg-win.webp', 'img/goldbar.webp', 'img/dollar.webp', 'img/candles.webp', 'data.json', 'world.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== 'byrex-shown').map(k => caches.delete(k))))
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
  if (same && u.pathname.startsWith('/telegram')) return; // the Telegram link page is not part of the app

  const key = req.mode === 'navigate' ? 'index.html' : keyFor(req);
  // the network copy is always saved when it arrives, even after the 3 s fallback, so the next open is up to date
  const net = fetch(req).then(async res => {
    if (res && res.ok) await (await caches.open(CACHE)).put(key, res.clone());
    return res;
  });
  e.waitUntil(net.catch(() => {}));
  e.respondWith((async () => {
    try {
      return await Promise.race([net, new Promise((_, no) => setTimeout(() => no(new Error('slow')), 3000))]);
    } catch (err) {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(key) || (same ? await cache.match(req, { ignoreSearch: true }) : null);
      return hit || net;
    }
  })());
});

// Notifications: the push carries no text; ask the server what to show (same text for everyone).
self.addEventListener('push', e => {
  e.waitUntil((async () => {
    let m = null, more = [], again = false, nm = 'گەرم و نەرم', lg = '';
    try {
      const sub = await self.registration.pushManager.getSubscription();
      const r = (await (await fetch('/api/push/latest', { method: 'POST', cache: 'no-store', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ep: sub ? sub.endpoint : '' }) })).json()); m = r.m; more = r.more || []; lg = r.lang || ''; nm = ({ ar: 'BYREX', en: 'BYREX' })[lg] || nm;
    } catch (err) {}
    // every message is shown once on this phone: if it was already shown, show another new one, else repeat it without a sound
    try {
      const c = await caches.open('byrex-shown'), k = './shown-ids', old = await c.match(k), ids = old ? await old.json() : [];
      if (m && m.id) {
        if (ids.includes(m.id)) { const n = more.find(x => x && x.id && !ids.includes(x.id)); if (n) m = n; else again = true; }
        if (!ids.includes(m.id)) await c.put(k, new Response(JSON.stringify([m.id, ...ids].slice(0, 60))));
      }
    } catch (err) {}
    const title = m && m.title ? nm + ' · ' + m.title : nm + ' · BYREX';
    return self.registration.showNotification(title, {
      body: (m && m.body) || ({ ar: 'يوجد جديد في التطبيق', en: 'Something new is in the app' })[lg] || 'شتێکی نوێ لە ئەپەکە هەیە',
      icon: 'img/rx-icon4.png', badge: 'icon-192-g.png', tag: (m && m.id) || 'byrex', dir: 'rtl', lang: 'ckb', silent: again,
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
