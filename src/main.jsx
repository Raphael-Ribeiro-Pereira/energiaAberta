import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/nunito-sans' // fonte sóbria e fácil de ler, guardada no próprio app (funciona offline)
import './index.css'
import App from './App.jsx'
import { Provedor } from './estado.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provedor>
      <App />
    </Provedor>
  </StrictMode>,
)

// PWA (abrir sem internet): só na versão final ("npm run build"). No "npm run dev" o cache atrapalharia.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker
    .register('/sw.js')
    .then(() => navigator.serviceWorker.ready)
    .then((registro) => {
      // pede para o service worker guardar tudo o que a página já baixou (JS, CSS, fontes, ícones)
      const arquivos = performance.getEntriesByType('resource').map((r) => r.name)
      registro.active?.postMessage({ guardar: ['/', ...arquivos] })
    })
    .catch(() => {}) // sem HTTPS (ex.: IP local no celular) o navegador não deixa; o app funciona igual
}
