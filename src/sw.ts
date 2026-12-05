/// <reference lib="webworker" />
import { clientsClaim } from 'workbox-core';
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching';
import { RangeRequestsPlugin } from 'workbox-range-requests';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import { CacheFirst } from 'workbox-strategies';

declare let self: ServiceWorkerGlobalScope;

const MEDIA_CACHE_NAME = 'smart-detective-media-v1';

// Take control immediately on install/activate
self.skipWaiting();
clientsClaim();

// Precache all Vite build outputs + public assets (HTML, CSS, JS, MJS worker, PNGs, MP4)
cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST);

// Serve cached MP4 & PNG media with RangeRequestsPlugin so iPad Safari & Windows <video> play 100% offline
registerRoute(
  ({ request, url }) =>
    request.destination === 'video' ||
    url.pathname.endsWith('.mp4') ||
    url.pathname.startsWith('/assets/aistudio/'),
  new CacheFirst({
    cacheName: MEDIA_CACHE_NAME,
    plugins: [new RangeRequestsPlugin()],
  })
);

// App Shell Navigation fallback for offline launch & reloads
const navigationHandler = createHandlerBoundToURL('/index.html');
const navigationRoute = new NavigationRoute(navigationHandler, {
  denylist: [/^\/api\//],
});
registerRoute(navigationRoute);

// Allow app to request full offline warm-up of specific URLs (such as the full MP4 video)
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'ENSURE_MEDIA_CACHED') {
    const urls: string[] = Array.isArray(event.data.urls) ? event.data.urls : [];
    event.waitUntil(
      (async () => {
        const cache = await caches.open(MEDIA_CACHE_NAME);
        await Promise.all(
          urls.map(async (url) => {
            const existing = await cache.match(url);
            if (!existing) {
              const response = await fetch(url, { cache: 'reload' });
              if (response.ok) {
                await cache.put(url, response.clone());
              }
            }
          })
        );
      })()
    );
  }
});
