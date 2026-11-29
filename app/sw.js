// Autoking Taller: deja la app lista para abrir aunque el internet falle un momento.
// Siempre busca la versión nueva primero; si no hay internet, usa la última guardada.
// Los datos (Supabase) nunca se guardan aquí: van directo a la nube.
const C = 'autoking-app-v3';
const BASE = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const LIBS = /^https:\/\/(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net)\//;
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  const own = u.origin === location.origin && u.pathname.startsWith('/app/');
  if (!own && !LIBS.test(r.url)) return;
  e.respondWith(fetch(r).then(res => {
    if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); }
    return res;
  }).catch(() => caches.match(r, { ignoreSearch: own }).then(m => m || (r.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
