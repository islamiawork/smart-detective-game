/// <reference lib="webworker" />
import { clientsClaim } from 'workbox-core';
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching';
import { RangeRequestsPlugin } from 'workbox-range-requests';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import { CacheFirst } from 'workbox-strategies';

declare let self: ServiceWorkerGlobalScope;

const MEDIA_CACHE_NAME = 'smart-detective-media-v1';

const CORE_MEDIA_ASSETS = [
  '/assets/aistudio/gemini_generated_video_4535bdcf_34228e03.mp4',
  '/assets/aistudio/_________________________________2846a408.png',
  '/assets/aistudio/______________________________d1e9ccc4.png',
  '/assets/aistudio/__________________________8910282b.png',
  '/assets/aistudio/_______________________________091ec1b0.png',
  '/assets/aistudio/_____________________b15cc9a0.png',
  '/assets/aistudio/_____________________8761d7e7.png',
  '/assets/aistudio/cultural_questions_600_eb07ec2e.json',
  '/assets/aistudio/case-01_8eb4227d.json',
  '/assets/aistudio/__________________________f5b5cb68.png',
  '/assets/aistudio/_______________________57b9cd4f.png',
  '/assets/aistudio/___________________________c821db61.png',
  '/assets/aistudio/____________________________d398ca0d.png',
  '/assets/aistudio/_________________________________4fbfccef.png',
  '/assets/aistudio/____________________________b6bd46ac.png',
  '/assets/aistudio/_______________________________172bf3e4.png',
  '/assets/aistudio/_____________________________93a8d76f.png',
  '/assets/aistudio/__________________________________fec3d174.png',
  '/assets/aistudio/_________________________________2956128d.png',
  '/assets/aistudio/_______6___________________________d9915cec.png',
  '/assets/aistudio/____________________________________bbb35a7d.png',
  '/assets/aistudio/_________________________guilty_d96ff04a.png',
  '/assets/aistudio/1._____________________________________43f1a9fa.jpeg',
  '/assets/aistudio/2.___________________________3066b819.jpeg',
  '/assets/aistudio/3.________________________f5467703.jpeg',
  '/assets/aistudio/4.____________________________104a1241.jpeg',
  '/assets/aistudio/___________________8dfa50c8.jpeg',
  '/assets/aistudio/1.______________2e33d745.jpeg',
  '/assets/aistudio/4.____________________________________b4a0a8ea.jpeg',
  '/assets/aistudio/2._____________________________81c1ec56.jpeg',
  '/assets/aistudio/3._____________________________654f5521.jpeg',
  '/assets/aistudio/_______________________e0f828ac.jpeg',
  '/assets/aistudio/1._______________c2b5a83f.jpeg',
  '/assets/aistudio/2.________________a47e62b0.jpeg',
  '/assets/aistudio/________________6afd4676.jpeg',
  '/assets/aistudio/_______________4d411679.jpeg',
  '/assets/aistudio/5.______________63b0613a.jpeg',
  '/assets/aistudio/6.________________ddbb3d7e.jpeg',
  '/assets/aistudio/7.______________________464334e9.jpeg',
];

async function cacheFullMediaAsset(cache: Cache, url: string): Promise<boolean> {
  const existing = await cache.match(url, { ignoreSearch: true });
  if (existing && existing.status === 200) {
    return true;
  }
  try {
    // Fetch without Range header so Cache Storage always receives a full 200 OK response
    const response = await fetch(new Request(url, { cache: 'reload' }));
    if (response.ok && response.status === 200) {
      await cache.put(url, response.clone());
      return true;
    }
  } catch {
    // Offline or transient network error during background warm-up
  }
  return false;
}

async function warmMediaCache(urls: string[]): Promise<void> {
  const cache = await caches.open(MEDIA_CACHE_NAME);
  for (const url of urls) {
    await cacheFullMediaAsset(cache, url);
  }
}

// 1. Register unified Media & Video Range-request route FIRST (before precacheAndRoute)
// Guarantees Safari / iPadOS <video> Range: bytes=... requests receive 206 Partial Content from Cache Storage
const mediaStrategy = new CacheFirst({
  cacheName: MEDIA_CACHE_NAME,
  matchOptions: {
    ignoreSearch: true,
    ignoreVary: true,
  },
  plugins: [
    new RangeRequestsPlugin(),
    {
      // Ensure 206 network responses never overwrite or fail cache storage; fetch full 200 in background instead
      cacheWillUpdate: async ({ response }) => {
        return response && response.status === 200 ? response : null;
      },
      handlerDidError: async ({ request }) => {
        const cache = await caches.open(MEDIA_CACHE_NAME);
        return cache.match(request.url, { ignoreSearch: true });
      },
    },
  ],
});

registerRoute(
  ({ request, url }) =>
    request.destination === 'video' ||
    url.pathname.endsWith('.mp4') ||
    url.pathname.startsWith('/assets/aistudio/'),
  async (context) => {
    const { request, url } = context;
    const response = await mediaStrategy.handle(context);

    // If a Range request missed cache while online, warm the full 200 OK asset in the background
    if (request.headers.has('range')) {
      const cache = await caches.open(MEDIA_CACHE_NAME);
      const cached = await cache.match(url.pathname, { ignoreSearch: true });
      if (!cached) {
        context.event.waitUntil(cacheFullMediaAsset(cache, url.pathname));
      }
    }

    return response;
  }
);

// 2. Precache App Shell (HTML, CSS, JS, PDF worker .mjs, PWA icons)
cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST);

// 3. Offline App Shell navigation fallback
const navigationHandler = createHandlerBoundToURL('/index.html');
const navigationRoute = new NavigationRoute(navigationHandler, {
  denylist: [/^\/api\//],
});
registerRoute(navigationRoute);

// 4. Install & Activate lifecycle: immediately cache all core media once & take control
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(warmMediaCache(CORE_MEDIA_ASSETS));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // Clean legacy workbox caches if needed while keeping unified media cache
      await self.clients.claim();
    })()
  );
});

// 5. On-demand cache warm-up message from OfflineReadinessModal / App startup
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'ENSURE_MEDIA_CACHED') {
    const urls: string[] = Array.isArray(event.data.urls)
      ? event.data.urls
      : CORE_MEDIA_ASSETS;
    event.waitUntil(
      warmMediaCache(urls).then(() => {
        if (event.ports && event.ports[0]) {
          event.ports[0].postMessage({ ok: true });
        }
      })
    );
  }
});
