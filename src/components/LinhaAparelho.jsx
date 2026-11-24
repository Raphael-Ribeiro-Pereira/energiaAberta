import { brl0, kwh, pct } from '../lib/formato'
import Icone from './Icone.jsx'

// Fundo clarinho e ícone na cor do aparelho (escurecida para dar contraste)
export const fundoDaCor = (cor) => `color-mix(in srgb, ${cor} 18%, transparent)`
export const iconeDaCor = (cor) => `color-mix(in srgb, ${cor} 70%, var(--texto))`

// Uma linha da lista de aparelhos: ícone, nome, barra de quanto pesa na conta e R$ por mês
export default function LinhaAparelho({ ap, aoTocar, mostrarKwh = false }) {
  return (
    <button onClick={aoTocar} className="flex w-full items-center gap-3 rounded-2xl p-2 text-left transition-colors hover:bg-fundo-2 active:bg-fundo-2">
      {/* "vivo": o desenho do aparelho se mexe (sem parar, se ele está ligado agora) */}
      <span
        className="vivo relative grid size-14 shrink-0 place-items-center rounded-2xl"
        style={{ background: fundoDaCor(ap.cor), color: iconeDaCor(ap.cor), '--vezes': ap.ligado ? 'infinite' : undefined }}
      >
        <Icone nome={ap.icone} size={28} />
        {ap.ligado && <span className="absolute -top-1 -right-1 size-4 animate-pulsar rounded-full border-2 border-cartao bg-amarelo" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-lg leading-tight font-extrabold">{ap.nome}</span>
        <span className="mt-1.5 block h-2.5 overflow-hidden rounded-full bg-fundo-2">
          <span className="block h-full rounded-full transition-[width] duration-700" style={{ width: pct(ap.parte), background: ap.cor }} />
        </span>
        <span className="mt-1 block text-sm font-semibold text-suave">
          {pct(ap.parte)} da energia
          {mostrarKwh && ` · ${kwh(ap.kwhMes)}`}
          {ap.ligado && ' · ligado agora'}
        </span>
      </span>
      <span className="shrink-0 text-right">
        <span className="block text-xl font-black tabular-nums">{brl0(ap.reais)}</span>
        <span className="text-xs font-bold text-suave">por mês</span>
      </span>
    </button>
  )
}
