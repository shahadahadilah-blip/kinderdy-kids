import { createHash } from 'node:crypto'
import { readFile, readdir, writeFile } from 'node:fs/promises'

const assets = (await readdir('dist/assets')).sort().map(name => `assets/${name}`)
const files = ['index.html', 'manifest.webmanifest', 'favicon.svg', 'privacy.html', ...assets]
const hash = createHash('sha256')
for (const file of files) {
  hash.update(file).update(await readFile(`dist/${file}`))
}

const worker = `
const scope = self.registration.scope
const cachePrefix = 'kinderdy-offline:' + scope + ':'
const cacheName = cachePrefix + ${JSON.stringify(hash.digest('hex'))}
const files = ${JSON.stringify(files)}.map(file => new URL(file, scope).href)
const shell = new URL('index.html', scope).href

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(files.map(url => new Request(url, { cache: 'reload' })))
  ))
})

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(cachePrefix) && key !== cacheName)
      .map(key => caches.delete(key))
  )))
})

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (!url.href.startsWith(scope)) return

  if (request.mode === 'navigate' && (url.pathname === new URL(scope).pathname || url.pathname === new URL(shell).pathname)) {
    event.respondWith(fetch(request).catch(async () => {
      const cached = await (await caches.open(cacheName)).match(shell)
      return cached ?? Response.error()
    }))
  } else if (files.includes(url.href)) {
    event.respondWith((async () => {
      const cached = await (await caches.open(cacheName)).match(request)
      return cached ?? fetch(request)
    })())
  }
})
`
await writeFile('dist/sw.js', worker)
