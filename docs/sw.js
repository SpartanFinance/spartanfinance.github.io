/* Service worker de Spartan Finance. Versión: v185
   - Páginas y archivos propios: primero la red (siempre la última versión), con copia por si no hay internet.
   - Librerías externas (Tailwind, fuentes, OCR): se guardan y se refrescan en segundo plano.
   - Las llamadas al servidor (Apps Script) nunca se guardan. */
/* Notificaciones push (Firebase Cloud Messaging). Los datos de configuración son públicos. */
try {
  importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js', 'https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
  firebase.initializeApp({ apiKey: 'AIzaSyA2GU8PUfUAf7rQwfDAYDXEmg5oXLQBxPI', authDomain: 'spartan-finance-b4844.firebaseapp.com', projectId: 'spartan-finance-b4844', messagingSenderId: '654316087499', appId: '1:654316087499:web:a20a10972b43dbb0b5134e' });
  firebase.messaging().onBackgroundMessage(p => {
    const d = (p && p.data) || {};
    return self.registration.showNotification(d.titulo || 'Spartan Finance', Object.assign({ body: d.texto || '', badge: 'icons/badge-96.png', vibrate: [200,100,200], silent: false, tag: d.tag || 'sf-aviso', renotify: true, data: { url: d.url || './', ir: d.ir || '' } }, d.icono ? { icon: 'ico/' + d.icono + '.png' } : {}));
  });
} catch (e) { /* sin internet al instalar: la app funciona igual, solo sin notificaciones hasta la próxima actualización */ }
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    const ir = String((e.notification.data && e.notification.data.ir) || '').replace(/[^a-z]/g, '');
    for (const c of l) if ('focus' in c) { if (ir) c.postMessage({ sfIr: ir }); return c.focus(); }
    return clients.openWindow(ir ? './?ir=' + ir : ((e.notification.data && e.notification.data.url) || './'));
  }));
});
const V = 'sf-v185';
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
