const CACHE = 'xev9e-app-v1';
const ENGINE = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
const SHELL = ['./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(SHELL);
    try { const response = await fetch(ENGINE, {mode:'cors'}); if (response.ok) await cache.put(ENGINE,response); } catch (_) {}
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin && url.href !== ENGINE) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (req.mode === 'navigate') {
      try { const response = await fetch(req); if (response.ok) await cache.put(req,response.clone()); return response; }
      catch (_) { return (await cache.match(req)) || (await cache.match('./index.html')) || Response.error(); }
    }
    const cached = await cache.match(req);
    if (cached) return cached;
    const response = await fetch(req);
    if (response.ok || response.type === 'opaque') await cache.put(req,response.clone());
    return response;
  })());
});
