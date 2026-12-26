/* Smart Vocabulary PWA Notification & Web Push Handlers */
/* Imported by Workbox Service Worker */

self.addEventListener('push', (event) => {
  let payload = {};
  if (event.data) {
    try {
      payload = event.data.json();
    } catch {
      payload = { body: event.data.text() };
    }
  }

  const title =
    typeof payload.title === 'string' && payload.title.trim()
      ? payload.title.trim()
      : 'تذكّر هذه الكلمة';

  let resolvedImage = '';
  if (typeof payload.image === 'string' && payload.image.trim()) {
    try {
      const imgUrl = new URL(payload.image.trim(), self.location.origin);
      if (imgUrl.protocol === 'https:' || imgUrl.protocol === 'http:') {
        resolvedImage = imgUrl.toString();
      }
    } catch {
      resolvedImage = '';
    }
  }

  const isSilent = payload.silent === true;
  const vibratePattern = Array.isArray(payload.vibrate)
    ? payload.vibrate
    : isSilent
    ? []
    : [200, 100, 200];

  const notificationData = {
    url: (payload.data && payload.data.url) || '/',
    wordId: payload.data && payload.data.wordId ? payload.data.wordId : null,
    meaningId: payload.data && payload.data.meaningId ? payload.data.meaningId : null,
    triggerTadhakkur: Boolean(payload.data && payload.data.triggerTadhakkur),
    soundEnabled: !isSilent,
    slotId: payload.data && payload.data.slotId ? payload.data.slotId : null,
  };

  const options = {
    body: typeof payload.body === 'string' ? payload.body : '',
    icon: payload.icon || '/pwa-192x192.png',
    badge: payload.badge || '/pwa-192x192.png',
    ...(resolvedImage ? { image: resolvedImage } : {}),
    tag: payload.tag || 'tadhakkur-push',
    dir: 'rtl',
    lang: 'ar',
    silent: isSilent,
    renotify: !isSilent,
    ...(vibratePattern.length > 0 ? { vibrate: vibratePattern } : {}),
    requireInteraction: false,
    data: notificationData,
  };

  const notifyOpenClients = self.clients
    .matchAll({ type: 'window', includeUncontrolled: true })
    .then((clientList) => {
      for (const client of clientList) {
        if (client.url && client.url.startsWith(self.location.origin)) {
          client.postMessage({
            type: 'TADHAKKUR_PUSH_RECEIVED',
            payload: notificationData,
          });
        }
      }
    })
    .catch(() => undefined);

  event.waitUntil(
    Promise.all([self.registration.showNotification(title, options), notifyOpenClients])
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = event.notification.data || {};
  const meaningId = typeof data.meaningId === 'string' && data.meaningId ? data.meaningId : '';
  let openUrl = '/';
  try {
    const targetUrl = new URL(typeof data.url === 'string' && data.url ? data.url : '/', self.location.origin);
    if (meaningId) {
      targetUrl.searchParams.set('tadhakkur', meaningId);
    } else if (data.triggerTadhakkur && !targetUrl.searchParams.has('tadhakkur')) {
      targetUrl.searchParams.set('tadhakkur', 'open');
    }
    openUrl = `${targetUrl.pathname}${targetUrl.search}`;
  } catch {
    openUrl = meaningId ? `/?tadhakkur=${encodeURIComponent(meaningId)}` : '/?tadhakkur=open';
  }

  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then(async (clientList) => {
        const sameOriginClient =
          clientList.find((c) => c.url && c.url.startsWith(self.location.origin)) ||
          clientList[0];

        if (sameOriginClient && 'focus' in sameOriginClient) {
          await sameOriginClient.focus();
          sameOriginClient.postMessage({
            type: 'TADHAKKUR_NOTIFICATION_CLICK',
            payload: data,
          });
          return sameOriginClient;
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(openUrl);
        }
        return undefined;
      })
  );
});
