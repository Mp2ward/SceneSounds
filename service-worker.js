// Bump this name whenever the app's files change, so returning users get the new ones.
const CACHE_NAME = 'scenesounds-dtc-v8';
const BASE_URL = 'https://6a0b3f899caeeb832e0d9916--prismatic-stroopwafel-8c8443.netlify.app';

const ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/assets/dtc-icon.svg',
  '/icon-192.png',
  '/icon-512.png',
  '/apple-touch-icon.png',
  '/assets/monitor-embed.css?v=5',
  '/assets/monitor-embed.js?v=6',
  '/assets/laptop-patient-monitor-1000.webp'
];

// Install — cache core files
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      console.log('[SceneSounds] Caching app shell');
      // 'reload' skips the browser's own cache, so the new files are fetched fresh
      return cache.addAll(ASSETS.map(url => new Request(url, { cache: 'reload' })));
    })
  );
  self.skipWaiting();
});

// Activate — clean old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

// Fetch — serve from cache, fall back to network
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(cached => {
      return cached || fetch(event.request).then(response => {
        // Cache new successful responses
        if (response && response.status === 200 && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
        }
        return response;
      }).catch(() => {
        // Offline fallback
        if (event.request.destination === 'document') {
          return caches.match('/index.html');
        }
      });
    })
  );
});
