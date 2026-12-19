/* Tiny Flyers service worker: keeps the whole game on the device so it works in aeroplane mode.
   Bump CACHE (here and in app.js) whenever you publish changes. */
const CACHE = 'tf-v4';
importScripts('assets.js');
const FILES = [...self.TF_SHELL, ...self.TF_ASSETS];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    // Save files one by one so a single failure doesn't stop the rest.
    await Promise.all(FILES.map(u => c.add(new Request(u, {cache: 'reload'})).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE && k.startsWith('tf-')) await caches.delete(k);
    await self.clients.claim();
  })());
});

const KNOWN = new Set(FILES);
const rel = u => {               // the file's path inside the app, like "img/1f436.svg"
  const scope = new URL(self.registration.scope).pathname, p = new URL(u).pathname;
  return p.startsWith(scope) ? (p.slice(scope.length) || './') : null;
};

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(r, {ignoreSearch: true});
    const net = fetch(r).then(res => {
      if (res.ok && res.type === 'basic' && (hit || KNOWN.has(rel(r.url)))) c.put(r, res.clone());
      return res;
    }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }   // fast and offline-safe; refreshes in the background
    const res = await net;
    if (res) return res;
    if (r.mode === 'navigate') { const shell = await c.match('./') || await c.match('index.html'); if (shell) return shell; }
    return new Response('You are offline and this file was not saved yet.', {status: 503, headers: {'Content-Type': 'text/plain'}});
  })());
});
