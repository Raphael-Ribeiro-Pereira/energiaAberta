import { Lightbulb } from 'lucide-react'

// Caixa de dica: a lâmpada pisca e fica acesa quando a dica aparece
export default function Dica({ children }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-amarelo/70 bg-amarelo/10 p-3">
      <span className="vivo grid size-11 shrink-0 place-items-center rounded-full bg-cartao" style={{ '--vezes': 3 }}>
        <Lightbulb size={24} aria-hidden="true" />
      </span>
      <p className="font-semibold">
        <b>Dica:</b> {children}
      </p>
    </div>
  )
}
