import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

// Painel que sobe de baixo (padrão do Google Maps e do iFood): fica ao alcance do polegar.
// Fecha tocando fora, no X ou com a tecla Esc.
export default function Folha({ aberta, aoFechar, titulo, children }) {
  const painel = useRef(null)
  const fechar = useRef(aoFechar)
  fechar.current = aoFechar

  useEffect(() => {
    if (!aberta) return
    const anterior = document.activeElement
    const raiz = document.getElementById('root')
    const inertAnterior = raiz?.inert
    const overflow = document.body.style.overflow
    if (raiz) raiz.inert = true
    painel.current?.focus()
    const tecla = e => {
      if (e.key === 'Escape') {
        e.preventDefault()
        fechar.current()
        return
      }
      if (e.key !== 'Tab') return
      const focaveis = [...painel.current.querySelectorAll('a[href], button, input, select, textarea, [tabindex="0"]')]
        .filter(el => !el.disabled && el.getClientRects().length)
      const primeiro = focaveis[0]
      const ultimo = focaveis.at(-1)
      if (!primeiro || (e.shiftKey && document.activeElement === primeiro) || (!e.shiftKey && document.activeElement === ultimo) || document.activeElement === painel.current) {
        e.preventDefault()
        ;(e.shiftKey ? ultimo : primeiro)?.focus()
      }
    }
    addEventListener('keydown', tecla)
    document.body.style.overflow = 'hidden' // trava a rolagem da página por trás
    return () => {
      removeEventListener('keydown', tecla)
      document.body.style.overflow = overflow
      if (raiz) raiz.inert = inertAnterior
      if (anterior?.isConnected) anterior.focus()
    }
  }, [aberta])

  if (!aberta) return null
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 animate-aparecer bg-black/55" onClick={() => fechar.current()} />
      <div
        ref={painel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        className="relative max-h-[88dvh] w-full max-w-xl animate-subir overflow-y-auto rounded-t-3xl bg-cartao p-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-2xl outline-none"
      >
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-borda" />
        <div className="mb-4 flex items-start justify-between gap-3">
          <h2 className="text-2xl leading-tight font-black">{titulo}</h2>
          <button onClick={() => fechar.current()} aria-label="Fechar" className="grid size-11 shrink-0 place-items-center rounded-full bg-fundo-2">
            <X aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  )
}
