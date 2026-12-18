const cacheName = 'yananetlab-tmp-prompter-v1';
const home = new URL('./', self.location.href).href;
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.add(new Request(home, {cache:'reload'}));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.mode !== 'navigate' || request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !['/tmp','/tmp/','/tmp/index.html'].includes(url.pathname)) return;
  // Use the saved script immediately, and refresh the copy for the next visit.
  const refresh = fetch(home,{cache:'no-cache'}).then(async response => {
    if (!response.ok) throw new Error('Page unavailable');
    const cache = await caches.open(cacheName);
    await cache.put(home,response.clone());
    return response;
  });
  event.waitUntil(refresh.then(()=>{},()=>{}));
  event.respondWith(caches.open(cacheName).then(cache=>cache.match(home)).then(copy=>copy||refresh));
});
