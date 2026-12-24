// Copia de la app en el dispositivo. vite.config.ts rellena la versión y los archivos.
const CACHE = 'mates-__VERSION__'
const ARCHIVOS = __ARCHIVOS__

self.addEventListener('install', (e) => {
  self.skipWaiting()
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS.map((a) => new Request(a, { cache: 'reload' })))))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('mates-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (e) => {
  const { request } = e
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return
  if (request.mode === 'navigate') {
    // La página, siempre la última si hay conexión
    e.respondWith(fetch(request).catch(() => caches.match('./')))
    return
  }
  // Los archivos llevan la versión en el nombre: la copia guardada siempre vale
  e.respondWith(caches.match(request).then((r) => r ?? fetch(request)))
})
