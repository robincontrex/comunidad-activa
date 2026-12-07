// Service worker: guarda la app para que abra aunque no haya internet.
// Cambia la versión cada vez que publiquen cambios.
const VERSION = "ca-v34";
const ARCHIVOS = ["./", "index.html", "styles.css", "app.js", "data.js", "icons.js", "lugares-base.js", "lugares.js", "google-config.js", "google.js", "avisos.js", "firebase-config.js", "auth.js", "db.js", "idiomas.js", "accesibilidad.js", "calles.json", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "icons/favicon-64.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Red primero (para ver siempre lo más nuevo) y, si no hay internet, la copia guardada.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(
    fetch(e.request).then(r => { const copia = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copia)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match("index.html")))
  );
});
