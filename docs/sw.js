/* Service worker de Spartan Finance. Versión: v124
   - Páginas y archivos propios: primero la red (siempre la última versión), con copia por si no hay internet.
   - Librerías externas (Tailwind, fuentes, OCR): se guardan y se refrescan en segundo plano.
   - Las llamadas al servidor (Apps Script) nunca se guardan. */
const V = 'sf-v124';
const BASE = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== 'GET') return;
  if (/(^|\.)script\.google\.com$|googleusercontent\.com$|mercadopago|dolarapi|argentinadatos|yahoo/.test(u.hostname)) return;
  if (u.origin === location.origin) {
    e.respondWith(fetch(req).then(r => { if (r.ok) { const cp = r.clone(); caches.open(V).then(c => c.put(req, cp)); } return r; })
      .catch(() => caches.match(req).then(m => m || caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.open(V).then(c => c.match(req).then(m => {
    const red = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()); return r; }).catch(() => m);
    return m || red;
  })));
});
