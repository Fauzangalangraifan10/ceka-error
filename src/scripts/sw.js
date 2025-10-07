import { precacheAndRoute } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { StaleWhileRevalidate, CacheFirst } from 'workbox-strategies';
import { ExpirationPlugin } from 'workbox-expiration';
// ✅ 1. Impor plugin baru
import { CacheableResponsePlugin } from 'workbox-cacheable-response';

// Precache App Shell
precacheAndRoute(self.__WB_MANIFEST);

// Cache untuk API Dicoding Story
registerRoute(
  ({ url }) => url.href.startsWith('https://story-api.dicoding.dev/'),
  new StaleWhileRevalidate({
    cacheName: 'story-api-cache',
    plugins: [
      // ✅ 2. Tambahkan plugin ini untuk memastikan hanya respons yang valid yang di-cache
      new CacheableResponsePlugin({
        statuses: [0, 200], // 0 untuk opaque responses (gambar), 200 for OK
      }),
      new ExpirationPlugin({ maxEntries: 100, maxAgeSeconds: 30 * 24 * 60 * 60 }), // 30 hari
    ],
  }),
);

// Cache untuk Aset Eksternal (Fonts, Peta, dll)
registerRoute(
  ({ request }) => request.destination === 'style' || request.destination === 'script' || request.destination === 'font',
  new CacheFirst({
    cacheName: 'assets-cache',
    plugins: [
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
      new ExpirationPlugin({ maxEntries: 60, maxAgeSeconds: 30 * 24 * 60 * 60 }),
    ],
  }),
);

// Event listener untuk push notification
self.addEventListener('push', (event) => {
  let body;
  try {
    const data = event.data.json();
    body = data.options.body;
  } catch (e) {
    body = event.data.text();
  }

  const title = 'Dicoding Story App';
  const options = {
    body: body,
    icon: '/images/icons/icon-192x192.png', // Pastikan path ikon benar
    badge: '/images/icons/icon-72x72.png', // Pastikan path ikon benar
    vibrate: [200, 100, 200],
  };

  event.waitUntil(self.registration.showNotification(title, options));
});