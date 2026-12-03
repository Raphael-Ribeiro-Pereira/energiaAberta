// A interface pode ser consultada offline. A casa ao vivo sempre consulta o servidor.
const CACHE = 'energia-aberta-v3'
const inicio = '/'
function arquivoDoApp(url) {
  const u = new URL(url, location.href)
  return u.origin === location.origin && (/^\/(assets|icons)\//.test(u.pathname) || ['/manifest.webmanifest', '/favicon.svg'].includes(u.pathname))
}

self.addEventListener('install', evento => {
  evento.waitUntil((async () => {
    const cache = await caches.open(CACHE)
    await cache.addAll([inicio, '/manifest.webmanifest', '/favicon.svg'])
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', evento => {
  evento.waitUntil((async () => {
    const nomes = await caches.keys()
    await Promise.all(nomes.filter(n => n.startsWith('energia-aberta-') && n !== CACHE).map(n => caches.delete(n)))
    await self.clients.claim()
  })())
})

self.addEventListener('message', evento => {
  const urls = evento.data?.guardar
  if (!Array.isArray(urls)) return
  evento.waitUntil(caches.open(CACHE).then(cache =>
    Promise.allSettled([...new Set(urls.filter(arquivoDoApp))].map(url => cache.add(url)))
  ))
})

self.addEventListener('fetch', evento => {
  const pedido = evento.request
  const url = new URL(pedido.url)
  const pagina = pedido.mode === 'navigate' && url.pathname === inicio
  if (pedido.method !== 'GET' || url.origin !== location.origin || (!pagina && !arquivoDoApp(url))) return
  evento.respondWith((async () => {
    const cache = await caches.open(CACHE)
    const chave = pagina ? inicio : pedido
    const guardado = await cache.match(chave, {ignoreVary: true})
    if (!pagina && guardado) return guardado
    try {
      const resposta = await fetch(pedido)
      if (resposta.ok) {
        evento.waitUntil(cache.put(chave, resposta.clone()).catch(() => {}))
      } else if (pagina && guardado) return guardado
      return resposta
    } catch {
      return guardado ?? Response.error()
    }
  })())
})
