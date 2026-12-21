/* 素材工具箱 — offline cache for the whole site (homepage + every tool page).
   The cache name carries the build id, so a rebuilt site never serves a stale page. */
const BUILD = '5e6b5cd92d'
const CACHE = 'toolbox-' + BUILD
const CORE = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "icon.svg",
  "viewer/index.html",
  "viewer/boot.js",
  "viewer/app.js"
]
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()))
})
self.addEventListener('activate', (e) => {
  /* 第 95 轮（gpt-6.3-astra 复审）：以前删掉「所有不是当前 CACHE 的缓存」——
     GitHub Pages 同域名下的其它项目共用 CacheStorage，会被这个 SW 清掉。
     只删自己这个站点前缀的旧版本。 */
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith('toolbox-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()))
})
self.addEventListener('fetch', (e) => {
  const req = e.request
  const url = new URL(req.url)
  if (url.origin !== location.origin || req.method !== 'GET') return
  // Navigations: network first (so a rebuilt page shows up), cache as the offline fallback.
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((res) => {
      /* 第 95 轮（gpt-6.3-astra 复审）：fetch 遇到 404/500 不会 reject —— 以前会把错误页缓存下来
         覆盖原本正常的离线页面。只在 res.ok 时才写缓存；并且用 waitUntil 绑定生命周期。 */
      if (res.ok) {
        const copy = res.clone()
        e.waitUntil(caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {}))
      }
      return res
    }).catch(async () => {
      /* 第 95 轮：离线时 viewver/ 这类目录请求命中不了（缓存键里是 viewer/index.html）→
         以前统一回退根 index.html（首页）—— 打 viewer 给首页是错的。先按目录找对应的 index，再回退根。 */
      const hit = await caches.match(req, { ignoreSearch: true })
      if (hit) return hit
      const p = url.pathname
      if (p.endsWith('/')) { const d = await caches.match(p + 'index.html'); if (d) return d }
      return caches.match('index.html')
    }))
    return
  }
  // Everything else is cache-first: the files only change when the build id changes.
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
    if (res.ok) {
      const copy = res.clone()
      e.waitUntil(caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {}))
    }
    return res
  })))
})
