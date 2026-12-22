// Coque de l'application en cache ; les cartes des zones sont gérées par hors-ligne.js (cache « zones »).
const VERSION = '6385ae9843';   // remplacé par outils/generer.mjs
const COQUE = 'coque-' + VERSION, ZONES = 'zones';
const FICHIERS = ["index.html","hors-ligne.js","fichiers.js","zones.js","relais_osm.js","manifest.webmanifest","vendor/leaflet.js","polices/barlow-condensed-latin-500-normal.woff2","polices/barlow-condensed-latin-600-normal.woff2","polices/barlow-latin-400-normal.woff2","polices/barlow-latin-500-normal.woff2","polices/barlow-latin-600-normal.woff2","polices/ibm-plex-mono-latin-400-normal.woff2","polices/ibm-plex-mono-latin-500-normal.woff2","icones/180.png","icones/192.png","icones/512-plein.png","icones/512.png"];     // remplacé par outils/generer.mjs

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(COQUE);
    await c.addAll(FICHIERS.map(f => new Request(f, {cache: 'reload'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const n of await caches.keys()) if (n.startsWith('coque-') && n !== COQUE) await caches.delete(n);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const page = e.request.mode === 'navigate';
    const cache = await caches.open(u.pathname.includes('/z/') ? ZONES : COQUE);
    const r = await cache.match(page ? './index.html' : e.request, {ignoreSearch: true});
    return r || fetch(e.request);
  })());
});
