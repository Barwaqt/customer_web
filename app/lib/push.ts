'use client';

// Firebase web config comes from the API at runtime, so this app keeps no
// Firebase keys in its own environment. The service worker gets the same config
// from the API when it is served.
export type PushConfig = {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  vapidKey: string;
};

let cachedConfig: PushConfig | null = null;

export function canEnablePush() {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'Notification' in window
  );
}

export function notificationPermission(): NotificationPermission | 'unsupported' {
  return canEnablePush() ? Notification.permission : 'unsupported';
}

export async function loadPushConfig(): Promise<PushConfig | null> {
  if (cachedConfig) return cachedConfig;
  try {
    const response = await fetch('/api/commerce/notifications/config', {
      cache: 'no-store',
    });
    if (!response.ok) {
      console.warn('[push] config request failed with HTTP', response.status);
      return null;
    }
    const payload = await response.json();
    const config = payload?.data as PushConfig | null | undefined;
    if (!config) {
      console.warn(
        '[push] the API returned an empty web config. Set FIREBASE_WEB_API_KEY, FIREBASE_WEB_MESSAGING_SENDER_ID, FIREBASE_WEB_APP_ID and FIREBASE_WEB_VAPID_KEY in server/.env, then restart the API.',
      );
      return null;
    }
    const missing = (
      [
        'apiKey',
        'projectId',
        'messagingSenderId',
        'appId',
        'vapidKey',
      ] as const
    ).filter((key) => !config[key]);
    if (missing.length) {
      console.warn('[push] web config is missing:', missing.join(', '));
      return null;
    }
    cachedConfig = config;
    return config;
  } catch {
    return null;
  }
}

async function messaging(config: PushConfig) {
  const { getApps, initializeApp } = await import('firebase/app');
  const { getMessaging } = await import('firebase/messaging');
  const app =
    getApps()[0] ||
    initializeApp({
      apiKey: config.apiKey,
      authDomain: config.authDomain,
      projectId: config.projectId,
      storageBucket: config.storageBucket,
      messagingSenderId: config.messagingSenderId,
      appId: config.appId,
    });
  return getMessaging(app);
}

async function saveToken(token: string) {
  const response = await fetch('/api/commerce/notifications/devices', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, platform: 'WEB' }),
  });
  if (!response.ok) {
    let reason = '';
    try {
      const body = await response.json();
      reason = body?.error?.message || '';
    } catch {
      reason = '';
    }
    console.warn('[push] saving the token failed:', response.status, reason);
    throw new Error(
      reason || `Could not save this device for alerts (HTTP ${response.status}).`,
    );
  }
  console.info('[push] token saved for this browser');
}

// Registers the device with FCM and the API. Call from a user gesture the
// first time; later calls are safe because permission is already granted.
export async function enablePush() {
  if (!canEnablePush()) {
    console.warn(
      '[push] this browser cannot show notifications: it needs https, a service worker and the Notification API. On iPhone, add the site to the home screen first.',
    );
    return false;
  }
  const config = await loadPushConfig();
  if (!config) return false;
  if (Notification.permission === 'denied') {
    console.warn('[push] notifications are blocked for this site');
    return false;
  }
  if (Notification.permission !== 'granted') {
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return false;
  }
  const registration = await navigator.serviceWorker.register(
    '/firebase-messaging-sw.js',
  );
  await navigator.serviceWorker.ready;
  const { getToken } = await import('firebase/messaging');
  let token: string;
  try {
    token = await getToken(await messaging(config), {
      vapidKey: config.vapidKey,
      serviceWorkerRegistration: registration,
    });
  } catch (error) {
    console.warn('[push] FCM did not give a token:', (error as Error).message);
    throw new Error(
      'The browser could not register for alerts. Check that notifications are allowed and try again.',
    );
  }
  if (!token) {
    console.warn('[push] FCM returned an empty token');
    return false;
  }
  await saveToken(token);
  return true;
}

// Foreground pushes are not shown by the service worker, so display them here.
export async function listenForPush() {
  if (!canEnablePush() || Notification.permission !== 'granted') return () => {};
  const config = await loadPushConfig();
  if (!config) return () => {};
  const { onMessage } = await import('firebase/messaging');
  return onMessage(await messaging(config), (payload) => {
    const title = payload.data?.title || 'Barwaqt';
    const notification = new Notification(title, {
      body: payload.data?.body || '',
      icon: '/icon.svg',
      data: { link: payload.data?.link || '/profile' },
    });
    notification.onclick = () => {
      window.focus();
      window.location.assign(notification.data?.link || '/profile');
      notification.close();
    };
  });
}
