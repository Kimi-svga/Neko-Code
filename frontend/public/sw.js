const CACHE_NAME = 'neko-dev-shell-v1'
const STATIC_FILES = [
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
  '/icons/apple-touch-icon.png',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then(async (cache) => {
        const response = await fetch('/')
        if (!response.ok) {
          throw new Error(`Unable to cache app shell: ${response.status}`)
        }

        const html = await response.clone().text()
        await cache.put('/', response)
        const assets = Array.from(
          html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g),
          (match) => match[1],
        )
        await cache.addAll([...new Set([...STATIC_FILES, ...assets])])
      })
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('neko-dev-shell-') && key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (
    url.pathname === '/api' ||
    url.pathname === '/auth' ||
    url.pathname === '/health' ||
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/auth/')
  ) {
    return
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() =>
        caches.match('/').then((response) => response || Response.error()),
      ),
    )
    return
  }

  if (
    url.pathname.startsWith('/assets/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname === '/manifest.webmanifest'
  ) {
    event.respondWith(
      (async () => {
        const cached = await caches.match(request)
        if (cached) return cached

        const response = await fetch(request)
        if (response.ok) {
          await caches
            .open(CACHE_NAME)
            .then((cache) => cache.put(request, response.clone()))
            .catch(() => undefined)
        }
        return response
      })(),
    )
  }
})

self.addEventListener('push', (event) => {
  const raw = event.data ? event.data.text() : ''
  let payload = {}
  try {
    payload = JSON.parse(raw)
  } catch {
    payload = { body: raw }
  }

  const title = payload.title || 'NekoDev'
  const options = {
    body: payload.body || '',
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    data: { url: payload.url || '/' },
  }
  event.waitUntil(self.registration.showNotification(title, options))
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const targetUrl = event.notification.data?.url || '/'
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      const existing = clientList[0]
      if (existing && targetUrl.startsWith(self.location.origin)) {
        return existing.navigate(targetUrl).then(() => existing.focus())
      }
      return self.clients.openWindow(targetUrl)
    }),
  )
})
