import { ChevronLeft } from 'lucide-react'
import { useApp } from '../estado.jsx'

// Moldura padrão de cada tela: título, subtítulo e botão "Voltar" (nas telas que saem do "Mais")
export default function Tela({ titulo, subtitulo, voltar, extra, ampla = false, children }) {
  const { ir } = useApp()
  return (
    // ampla: telas que no PC usam duas colunas
    <main className={`mx-auto ${ampla ? 'max-w-xl md:max-w-6xl' : 'max-w-xl md:max-w-3xl'} animate-entrar px-4 pt-4 pb-32 md:px-8 md:pt-6 md:pb-12`}>
      {voltar && (
        <button
          onClick={() => (history.length > 1 ? history.back() : ir(voltar))}
          className="-ml-3 mb-1 inline-flex min-h-11 items-center gap-1 rounded-full px-3 font-extrabold text-marca"
        >
          <ChevronLeft aria-hidden="true" /> Voltar
        </button>
      )}
      {titulo && (
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl leading-tight font-black">{titulo}</h1>
            {subtitulo && <p className="mt-1 font-semibold text-suave">{subtitulo}</p>}
          </div>
          {extra}
        </div>
      )}
      {children}
    </main>
  )
}
