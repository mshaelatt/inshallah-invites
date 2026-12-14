/* Notifications for the admin panel and collaborator accounts. Shows pushes from api/_push.js and opens the right page when one is tapped.
   It has no fetch handler, so it never changes how any page of the site loads. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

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
