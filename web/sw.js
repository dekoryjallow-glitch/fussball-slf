// Service Worker für die Homescreen-App. Version und Dateiliste setzt pipeline/build-web.mjs ein.
const VERSION = '__VERSION__';
const SHELL = __SHELL__;            // Seite, Druckmotive, Schriften, Icons: beim Installieren laden
const DATA = ['data.json'];         // Spieldaten: beim Installieren laden, danach aus dem Cache
const LAZY = ['data-more.json'];    // Zusatzdaten: beim ersten Abruf speichern
const CACHE = 'nolook-' + VERSION;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll([...SHELL, ...DATA])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('nolook-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.includes('/api/')) return; // Räume und VAR nie aus dem Cache
  if (/\/(impressum|datenschutz|warteliste)(\.html)?$/.test(url.pathname)) return; // Rechtstexte und Warteliste immer frisch, nie durch die Spielseite ersetzen
  const path = url.pathname.replace(/^.*\//, '') || 'index.html';
  const isPage = e.request.mode === 'navigate';
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // Seite: aus dem Cache (sofortiger Start), die neue Version kommt über ein neues Service-Worker-Update
    const hit = await cache.match(isPage ? 'index.html' : e.request, { ignoreSearch: true });
    if (hit) return hit;
    const res = await fetch(e.request);
    if (res.ok && (LAZY.includes(path) || url.pathname.includes('/kurvenheft/') || url.pathname.includes('/pwa/'))) cache.put(e.request, res.clone());
    return res;
  })().catch(() => caches.match('index.html')));
});
