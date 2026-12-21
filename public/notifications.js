// Imported by the generated PWA service worker. Never show private text on lock screens.
self.addEventListener('push', (event) => {
  event.waitUntil(self.registration.showNotification('Second Brain', {
    body: 'You have a reminder due. Open to view it.',
    icon: '/pwa-192x192.png', badge: '/pwa-64x64.png', tag: 'second-brain-reminders',
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    const url = new URL('/reminders', self.location.origin).href;
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const existing = windows.find((client) => client.url === url);
    if (existing) return existing.focus();
    return self.clients.openWindow(url);
  })());
});
