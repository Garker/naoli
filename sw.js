/* global self, precache, URL, caches, Request, fetch */
// Vite 在构建时注入 precache。作用域用于隔离同一 GitHub Pages 域名下的不同项目。
const scope = self.registration.scope
const prefix = 'naoli:' + scope + ':'
const cacheName = prefix + precache.version
// Cloudflare 将 index.html 重定向到目录。带跳转记录的缓存响应不能用于导航。
const assets = new Set(
  precache.files.map((file) => (file === 'index.html' ? scope : new URL(file, scope).href)),
)

self.addEventListener('install', (event) => {
  // 安装成功前保留上一版，避免训练过程中切换到不匹配的懒加载模块。
  event.waitUntil(
    caches
      .open(cacheName)
      .then((cache) =>
        cache.addAll(
          [...assets].map((url) => new Request(url, { cache: 'reload', redirect: 'error' })),
        ),
      ),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(
        keys
          .filter((key) => key.startsWith(prefix) && key !== cacheName)
          .map((key) => caches.delete(key)),
      )
      await self.clients.claim()
    })(),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return
  const url = new URL(request.url)
  url.search = ''
  const key = request.mode === 'navigate' && !assets.has(url.href) ? scope : url.href
  if (!assets.has(key)) return
  event.respondWith(caches.match(key, { cacheName }).then((cached) => cached || fetch(request)))
})
