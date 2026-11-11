// Service worker simples: guarda os arquivos do app para ele abrir sem internet.
// Só funciona em "localhost" ou HTTPS (regra dos navegadores). Pelo IP local no celular
// (http://192.168...) ele não é registrado, e o app funciona normalmente, só não fica offline.
const CACHE = 'energia-aberta-v1'

self.addEventListener('install', (evento) => {
  evento.waitUntil(caches.open(CACHE).then((c) => c.addAll(['/', '/manifest.webmanifest', '/favicon.svg'])))
  self.skipWaiting()
})

self.addEventListener('activate', (evento) => {
  // apaga caches de versões antigas
  evento.waitUntil(caches.keys().then((nomes) => Promise.all(nomes.filter((n) => n !== CACHE).map((n) => caches.delete(n)))))
  self.clients.claim()
})

// A página manda a lista de arquivos que já baixou (JS, CSS, fontes) para guardarmos também
self.addEventListener('message', (evento) => {
  const urls = (evento.data?.guardar ?? []).filter((u) => new URL(u, location.href).origin === location.origin)
  evento.waitUntil(caches.open(CACHE).then((c) => c.addAll(urls)).catch(() => {}))
})

self.addEventListener('fetch', (evento) => {
  const pedido = evento.request
  if (pedido.method !== 'GET' || new URL(pedido.url).origin !== location.origin) return

  // Página: tenta a rede primeiro (pega a versão nova); sem internet, usa a guardada
  if (pedido.mode === 'navigate') {
    evento.respondWith(
      fetch(pedido)
        .then((resposta) => {
          const copia = resposta.clone()
          caches.open(CACHE).then((c) => c.put('/', copia))
          return resposta
        })
        .catch(() => caches.match('/', { ignoreVary: true })),
    )
    return
  }

  // Demais arquivos: usa o guardado; se não tiver, baixa e guarda.
  // ignoreVary: o JS/CSS é pedido com cabeçalho "Origin" e o servidor responde "Vary: Origin";
  // sem isso, o arquivo guardado não "bate" e o app fica em branco sem internet.
  evento.respondWith(
    caches.match(pedido, { ignoreVary: true }).then(
      (guardado) =>
        guardado ||
        fetch(pedido).then((resposta) => {
          const copia = resposta.clone()
          caches.open(CACHE).then((c) => c.put(pedido, copia))
          return resposta
        }),
    ),
  )
})
