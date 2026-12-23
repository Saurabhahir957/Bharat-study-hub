const cacheName = 'bsh-' + VERSION
const canonical = (path) => path.replace(/\/$/, '') || '/'
self.addEventListener('install', (event) =>
  event.waitUntil(
    caches
      .open(cacheName)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  ),
)
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys())
        if (name.startsWith('bsh-') && name !== cacheName) {
          const previous = await caches.open(name)
          const paths = (await previous.keys())
            .map((r) => new URL(r.url).pathname)
            .filter((p) => p.startsWith('/learn/') && ROUTES.includes(p))
          if (paths.length) {
            const cache = await caches.open(cacheName)
            try {
              await cache.addAll([...paths, ...EXTRAS])
            } catch {
              continue
            }
          }
          await caches.delete(name)
        }
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('message', (event) => {
  if (typeof event.data !== 'string') return
  if (event.data.startsWith('remove:/learn/')) {
    event.waitUntil(caches.open(cacheName).then((c) => c.delete(event.data.slice(7))))
    return
  }
  if (!/^\/learn\/[a-z0-9-]+$/.test(event.data)) return
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(cacheName)
        await cache.addAll([event.data, ...EXTRAS])
        event.ports[0].postMessage(true)
      } catch {
        event.ports[0].postMessage(false)
      }
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  const req = event.request,
    url = new URL(req.url)
  if (req.method !== 'GET' || url.origin !== self.location.origin) return
  event.respondWith(
    (async () => {
      const cache = await caches.open(cacheName)
      if (req.mode === 'navigate') {
        try {
          return await fetch(req)
        } catch {
          const path = canonical(url.pathname)
          return (
            (await cache.match(path === '/' ? '/offline.html' : path)) ||
            (await cache.match('/offline.html'))
          )
        }
      }
      return (await cache.match(req)) || fetch(req)
    })(),
  )
})
