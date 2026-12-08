// Copenhagen Memories PWA Service Worker
// Enables YouTube-like App Shell instant preloading, offline caching, and stale-while-revalidate

const SW_VERSION = new URL(self.location.href).searchParams.get('v') || 'v1';
const CACHE_NAME = `cph-memories-${SW_VERSION}`;
const STATIC_CACHE_NAME = `cph-memories-static-${SW_VERSION}`;
const DATA_CACHE_NAME = `cph-memories-data-${SW_VERSION}`;

// Critical app shell routes to pre-cache immediately on install
const APP_SHELL_URLS = [
  '/',
  '/tours',
  '/bikes',
  '/souvenirs',
  '/account',
  '/manifest.json',
  '/icons/icon.svg',
  '/offline'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE_NAME).then((cache) => {
      // Best-effort pre-caching
      return cache.addAll(APP_SHELL_URLS).catch((err) => {
        console.warn('[SW] Pre-caching warning:', err);
      });
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== STATIC_CACHE_NAME && key !== DATA_CACHE_NAME && key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }

  // 1. API Requests -> Stale While Revalidate (load instantly from cache, update in background)
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      caches.open(DATA_CACHE_NAME).then((cache) => {
        return cache.match(request).then((cachedResponse) => {
          const fetchPromise = fetch(request)
            .then((networkResponse) => {
              if (networkResponse.status === 200) {
                cache.put(request, networkResponse.clone());
              }
              return networkResponse;
            })
            .catch(() => cachedResponse);

          // Return cached response instantly if available, else wait for network
          return cachedResponse || fetchPromise;
        });
      })
    );
    return;
  }

  // 2. Next.js Static Chunks, Images, Fonts -> Cache First
  if (
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname.match(/\.(png|jpg|jpeg|svg|webp|woff2|woff|css|js)$/)
  ) {
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }
        return fetch(request).then((networkResponse) => {
          if (networkResponse.status === 200) {
            const clone = networkResponse.clone();
            caches.open(STATIC_CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return networkResponse;
        });
      })
    );
    return;
  }

  // 3. Navigation (HTML pages) -> Network first with Instant Cached App Shell fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((networkResponse) => {
          const clone = networkResponse.clone();
          caches.open(STATIC_CACHE_NAME).then((cache) => cache.put(request, clone));
          return networkResponse;
        })
        .catch(async () => {
          const cachedResponse = await caches.match(request);
          if (cachedResponse) return cachedResponse;
          const rootCached = await caches.match('/');
          if (rootCached) return rootCached;
          const offlineCached = await caches.match('/offline');
          if (offlineCached) return offlineCached;
          return new Response(
            `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Copenhagen Memories - Offline</title><style>body{font-family:sans-serif;padding:24px;text-align:center;background:#F8FAFC;color:#0F172A}button{background:#CF3425;color:#fff;border:none;padding:12px 24px;border-radius:12px;font-weight:600;margin-top:16px;cursor:pointer}</style></head><body><h2>You are currently offline</h2><p>Please check your internet connection or use cached pages.</p><button onclick="window.location.reload()">Retry</button></body></html>`,
            { headers: { 'Content-Type': 'text/html' } }
          );
        })
    );
    return;
  }

  // Default: Network with Cache fallback
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      return cachedResponse || fetch(request).catch(() => cachedResponse);
    })
  );
});
