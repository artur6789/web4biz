// Only the public application shell is cached. Journals stay in localStorage.
const prefix = 'web4biz-daruma-';
const cacheName = prefix + 'panorama-3';
const base = self.registration.scope;
const home = new URL('index.html', base).href;
const files = ['index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'maskable-512.png', 'apple-touch-icon.png'].map(file => new URL(file, base).href);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(files.map(url => new Request(url, {cache:'reload'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(n => n.startsWith(prefix) && n !== cacheName).map(n => caches.delete(n)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const page = request.mode === 'navigate' && [base,home].includes(url.origin + url.pathname);
  if (!page && !files.includes(request.url)) return;
  const key = page ? home : request.url;
  const cached = caches.open(cacheName).then(cache => cache.match(key));
  const refresh = fetch(key,{cache:'no-cache'}).then(async response => {
    if (response.ok && !response.redirected && (!page || response.headers.get('content-type')?.includes('text/html'))) {
      const cache = await caches.open(cacheName);
      await cache.put(key,response.clone());
    }
    return response;
  });
  // Serve instantly on a slow connection. Revalidate in the background.
  event.waitUntil(refresh.catch(() => {}));
  event.respondWith(cached.then(hit => hit || refresh));
});
