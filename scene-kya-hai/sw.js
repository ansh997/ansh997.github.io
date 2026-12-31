/* Scene Kya Hai: the newest page when there is a network, the saved page when there is none. */
const STORE = 'scene-kya-hai-3';
const FILES = ['./', './qr.js', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
const keep = (request, response) => {
  const copy = response.clone();
  return caches.open(STORE).then(store => store.put(request, copy)).then(() => response);
};
self.addEventListener('install', event => event.waitUntil(caches.open(STORE).then(store => store.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(names => Promise.all(names.filter(name => name !== STORE && name.startsWith('scene-kya-hai')).map(name => caches.delete(name)))).then(() => self.clients.claim())));
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET') return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    event.respondWith(caches.match(request).then(hit => hit || fetch(request).then(response => keep(request, response))));
  } else if (url.origin === self.location.origin && url.pathname.startsWith('/scene-kya-hai/')) {
    event.respondWith(fetch(request.url, { cache: 'no-cache' }).then(response => keep(request, response), () => caches.match(request, { ignoreSearch: true })));
  }
});
