import { NextResponse, connection } from 'next/server';

// The file must be built on every request: it reads the API URL and the
// Firebase config at runtime. Without this Next serves a build-time copy, which
// bakes an empty config and stops the browser from getting an FCM token.
// `connection()` marks the route as dynamic. The `dynamic` route segment config
// is not allowed here because next.config.ts sets cacheComponents: true.

// Served from the site root so its scope covers the customer app. Config comes
// from the backend API at runtime, so this app keeps no Firebase keys in env.
export async function GET() {
  await connection();
  const base = (process.env.API_URL || 'http://localhost:4000/api/v1').replace(
    /\/$/,
    '',
  );
  let config: Record<string, string> = {};
  try {
    const response = await fetch(base + '/notifications/config', {
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
    if (response.ok) {
      const payload = await response.json();
      config = payload?.data || {};
    }
  } catch {
    config = {};
  }
  const source = `
importScripts('https://www.gstatic.com/firebasejs/11.0.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/11.0.2/firebase-messaging-compat.js');
firebase.initializeApp({
  apiKey: ${JSON.stringify(config.apiKey || '')},
  authDomain: ${JSON.stringify(config.authDomain || '')},
  projectId: ${JSON.stringify(config.projectId || '')},
  storageBucket: ${JSON.stringify(config.storageBucket || '')},
  messagingSenderId: ${JSON.stringify(config.messagingSenderId || '')},
  appId: ${JSON.stringify(config.appId || '')}
});
const messaging = firebase.messaging();
messaging.onBackgroundMessage((payload) => {
  const data = payload.data || {};
  self.registration.showNotification(data.title || 'Barwaqt', {
    body: data.body || '',
    icon: '/icon.svg',
    badge: '/icon.svg',
    tag: data.orderId ? 'order-' + data.orderId + '-' + (data.status || '') : 'barwaqt',
    renotify: true,
    data: { link: data.link || '/profile' }
  });
});
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const link = (event.notification.data && event.notification.data.link) || '/profile';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((open) => {
      for (const client of open) {
        if ('focus' in client) {
          client.navigate(link);
          return client.focus();
        }
      }
      return clients.openWindow(link);
    })
  );
});
`;
  return new NextResponse(source, {
    headers: {
      'Content-Type': 'application/javascript; charset=utf-8',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Service-Worker-Allowed': '/',
    },
  });
}
