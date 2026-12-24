/* The service worker of the business, collaborator and admin apps.
   Notifications: shows pushes from api/_push.js and opens the right page when one is tapped.
   Offline: pages always come from the network as before; only when there is no connection
   does a page being opened show offline.html instead of the browser's error. */
const OFF = 'ii-offline-1';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(OFF).then(c => c.addAll(['/offline.html', '/assets/app/icon-192.png'])).catch(() => {})); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ii-offline-') && k !== OFF).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.mode === 'navigate') { e.respondWith(fetch(r).catch(() => caches.match('/offline.html'))); return; }
  if (r.method === 'GET' && new URL(r.url).pathname === '/assets/app/icon-192.png') e.respondWith(fetch(r).catch(() => caches.match(r)));
});

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Inshallah Invites', {
    body: d.body || '',
    icon: '/assets/app/icon-192.png',
    badge: '/assets/app/badge-96.png',
    tag: d.tag || undefined,
    renotify: !!d.tag,
    data: { url: d.url || '/' },
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || '/', self.location.origin).href, page = url.split('#')[0];
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    for (const w of ws) if (w.url.split('#')[0] === page && 'focus' in w) return w.focus();
    return self.clients.openWindow(url);
  }));
});
