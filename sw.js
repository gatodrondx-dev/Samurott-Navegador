// Guarda la aplicación y los archivos locales que se consultan. Los mapas y los datos en directo se piden a internet.
const CACHE = 'mapa-espana-v58';
const BASE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './radar-semaforo.jpg',
  './DGT/Accidente.webp', './DGT/calzada cortada.jpg', './DGT/Carril cortado.jpg', './DGT/desprendimientod.jpg', './DGT/Niebla o Condiciones meteorologicas adversas.png', './DGT/obra.webp', './DGT/otro peligro.webp', './DGT/carril-unico.png',
  './sonidos/aviso-dgt.mp3', './sonidos/radar-fijo.mp3', './sonidos/exceso-radar-fijo.mp3', './sonidos/radar-movil.mp3', './sonidos/inicio-tramo.mp3', './sonidos/fin-tramo.mp3', './sonidos/exceso-media-tramo.mp3'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(BASE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((claves) => Promise.all(claves.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || req.cache === 'no-store') return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin && /^\/(dgt|dgtimg|ign)\//.test(url.pathname)) return;   // datos y fotos en directo: siempre de internet
  if (req.mode === 'navigate') {            // la página: primero internet, si no hay, la guardada
    e.respondWith(
      fetch(req).then((r) => { const c = r.clone(); caches.open(CACHE).then((x) => x.put('./index.html', c)); return r; })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }
  if (url.hostname === 'cdnjs.cloudflare.com' || url.origin === self.location.origin) {   // librería del mapa e iconos
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((r) => { const c = r.clone(); caches.open(CACHE).then((x) => x.put(req, c)); return r; }))
    );
  }
});
