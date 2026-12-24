// שומר עותק של האפליקציה בטלפון. כשיש רשת תמיד נטענת הגרסה החדשה; בלי רשת נטען העותק השמור.
const CACHE = 'air-v3';
const FILES = [
  "./",
  "app.js",
  "favicon.ico",
  "font/assistant-hebrew-wght-normal.woff2",
  "font/assistant-latin-wght-normal.woff2",
  "icons/apple-touch-icon.png",
  "icons/favicon-32.png",
  "icons/favicon.svg",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "icons/icon.svg",
  "index.html",
  "line/01.webp",
  "line/02.webp",
  "line/03.webp",
  "line/04.webp",
  "line/05.webp",
  "line/06.webp",
  "line/07.webp",
  "line/08.webp",
  "line/09.webp",
  "logo/iaf-sharp.webp",
  "logo/shahad-sharp.webp",
  "manifest.webmanifest",
  "photo/01.webp",
  "photo/02.webp",
  "photo/03.webp",
  "photo/04.webp",
  "photo/05.webp",
  "photo/06.webp",
  "photo/07.webp",
  "photo/08.webp",
  "photo/09.webp",
  "projects.js",
  "style.css"
];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(() => caches.match(e.request, {ignoreSearch: true})));
});
