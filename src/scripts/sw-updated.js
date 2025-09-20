/**
 * Service Worker untuk menangani Push Notifications
 * File ini harus berada di root public folder agar dapat diakses
 */

const CACHE_NAME = 'story-app-v1';

// Install event - cache resources if needed
self.addEventListener('install', (event) => {
  console.log('Service Worker: Installing...');
  self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activating...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Service Worker: Deleting old cache', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  clients.claim();
});

// Push event - handle incoming push notifications
self.addEventListener('push', (event) => {
  console.log('Service Worker: Push received', event);

  if (!event.data) {
    console.log('Service Worker: Push message has no data');
    return;
  }

  const data = event.data.json();
  console.log('Service Worker: Push data', data);

  const options = {
    body: data.options?.body || 'Anda memiliki notifikasi baru',
    icon: '/images/logo.png',
    badge: '/images/logo.png',
    vibrate: [200, 100, 200],
    data: {
      url: data.url || '/',
      storyId: data.storyId,
    },
    actions: [
      {
        action: 'view',
        title: 'Lihat Story',
        icon: '/images/logo.png',
      },
      {
        action: 'close',
        title: 'Tutup',
      },
    ],
    requireInteraction: true,
    silent: false,
  };

  event.waitUntil(
    self.registration.showNotification(data.title || 'Cerita Kuliner', options)
  );
});

// Message event - handle custom messages from main thread
self.addEventListener('message', (event) => {
  console.log('Service Worker: Message received', event.data);

  if (event.data && event.data.type === 'SHOW_NOTIFICATION') {
    const { title, options } = event.data.data;

    const notificationOptions = {
      body: options.body || 'Anda memiliki notifikasi baru',
      icon: options.icon || '/images/logo.png',
      badge: options.badge || '/images/logo.png',
      tag: options.tag || 'custom-notification',
      requireInteraction: options.requireInteraction || true,
      data: options.data || {},
      actions: [
        {
          action: 'view',
          title: 'Lihat',
        },
        {
          action: 'close',
          title: 'Tutup',
        },
      ],
    };

    event.waitUntil(
      self.registration.showNotification(title, notificationOptions)
    );
  }
});

// Notification click event - handle notification clicks
self.addEventListener('notificationclick', (event) => {
  console.log('Service Worker: Notification clicked', event);

  event.notification.close();

  if (event.action === 'view' && event.notification.data.url) {
    event.waitUntil(
      clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
        // Check if there's already a window/tab open with the target URL
        for (let i = 0; i < clientList.length; i++) {
          const client = clientList[i];
          if (client.url === event.notification.data.url && 'focus' in client) {
            return client.focus();
          }
        }

        // If no window/tab is open, open a new one
        if (clients.openWindow) {
          return clients.openWindow(event.notification.data.url);
        }
      })
    );
  }
});

// Background sync for offline functionality (if needed)
self.addEventListener('sync', (event) => {
  console.log('Service Worker: Background sync', event.tag);
  if (event.tag === 'background-sync') {
    event.waitUntil(
      // Handle background sync logic here
      console.log('Service Worker: Background sync completed')
    );
  }
});
