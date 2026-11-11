import { useState } from 'react'
import { Fan, Zap } from 'lucide-react'
import { useApp } from '../estado.jsx'
import { brl0, pct } from '../lib/formato'
import Tela from '../components/Tela.jsx'
import Folha from '../components/Folha.jsx'
import Icone from '../components/Icone.jsx'
import Faisca from '../components/Faisca.jsx'
import { fundoDaCor, iconeDaCor } from '../components/LinhaAparelho.jsx'

// Planta da casa vista de cima: cada cômodo "esquenta" (fica mais laranja) conforme gasta mais
const PLANTA = '"quarto banheiro" "sala sala" "cozinha servico"'

export default function Comodos() {
  const { dados: d, calor } = useApp()
  const [abertoId, setAbertoId] = useState(null)
  const aberto = d.porComodo.find((c) => c.id === abertoId)
  const maior = Math.max(...d.porComodo.map((c) => c.parte))
  const ranking = [...d.porComodo].sort((a, b) => b.kwhMes - a.kwhMes)

  return (
    <Tela titulo="Cômodos" subtitulo="Toque num cômodo para ver o que gasta lá dentro">
      <div className="rounded-[1.75rem] bg-[var(--parede)] p-[6px] shadow-xl">
        <div className="grid gap-[6px]" style={{ gridTemplateAreas: PLANTA, gridTemplateColumns: '1.3fr 1fr' }}>
          {d.porComodo.map((c) => (
            <button
              key={c.id}
              onClick={() => setAbertoId(c.id)}
              style={{ gridArea: c.area, background: `color-mix(in oklab, var(--laranja) ${Math.round((c.parte / maior) * 55)}%, var(--cartao))` }}
              className="relative flex min-h-36 flex-col justify-between rounded-[1.15rem] p-3 text-left transition-transform active:scale-[.98]"
            >
              <span className="flex items-start justify-between gap-1">
                <Icone nome={c.icone} size={30} />
                {c.ligado && (
                  <span className="inline-flex animate-pulsar items-center gap-0.5 rounded-full bg-amarelo px-2 py-0.5 text-xs font-black text-[#1E2226]">
                    <Zap size={12} aria-hidden="true" /> ligado
                  </span>
                )}
              </span>
              {calor && c.id === 'quarto' && <Fan aria-hidden="true" size={34} className="absolute top-12 right-3 animate-girar opacity-80 [animation-duration:.8s]" />}
              <span>
                <span className="block leading-tight font-extrabold">{c.nome}</span>
                <span className="block text-2xl font-black tabular-nums">{brl0(c.reais)}</span>
                <span className="text-sm font-bold opacity-80">{pct(c.parte)} da conta</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-3 text-sm font-bold text-suave">
        <span>gasta pouco</span>
        <span className="h-3 flex-1 rounded-full" style={{ background: 'linear-gradient(90deg, var(--cartao), color-mix(in oklab, var(--laranja) 55%, var(--cartao)))' }} />
        <span>gasta muito</span>
      </div>

      <section className="cartao mt-4">
        <h2 className="text-xl font-black">Ranking dos cômodos</h2>
        <ol className="mt-2 space-y-2">
          {ranking.map((c, i) => (
            <li key={c.id}>
              <button onClick={() => setAbertoId(c.id)} className="flex w-full items-center gap-3 rounded-2xl p-2 text-left hover:bg-fundo-2">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-fundo-2 font-black">{i + 1}º</span>
                <span className="flex-1 text-lg font-extrabold">{c.nome}</span>
                <span className="text-xl font-black tabular-nums">{brl0(c.reais)}</span>
              </button>
            </li>
          ))}
        </ol>
        <p className="mt-2 text-sm font-semibold text-suave">As luzes da casa foram divididas igualmente entre os cômodos.</p>
      </section>

      <Folha aberta={!!aberto} aoFechar={() => setAbertoId(null)} titulo={aberto?.nome}>
        {aberto && (
          <div className="space-y-3">
            <p className="text-lg font-semibold">
              <b className="text-3xl font-black">{brl0(aberto.reais)}</b> por mês · {pct(aberto.parte)} da conta
            </p>
            <ul className="space-y-2">
              {[...aberto.itens]
                .sort((a, b) => b.kwhMes - a.kwhMes)
                .map((ap) => (
                  <li key={ap.id} className="flex items-center gap-3 rounded-2xl bg-fundo-2 p-3">
                    <span className="grid size-12 shrink-0 place-items-center rounded-xl" style={{ background: fundoDaCor(ap.cor), color: iconeDaCor(ap.cor) }}>
                      <Icone nome={ap.icone} size={26} />
                    </span>
                    <span className="flex-1">
                      <span className="block font-extrabold">{ap.nome}</span>
                      <span className="text-sm font-semibold text-suave">
                        {pct(ap.kwhMes / aberto.kwhMes)} do cômodo{ap.ligado ? ' · ligado agora' : ''}
                      </span>
                    </span>
                    <span className="text-lg font-black tabular-nums">{brl0(ap.reais)}</span>
                  </li>
                ))}
            </ul>
            <div className="flex items-center gap-3 rounded-2xl border-2 border-amarelo/70 bg-amarelo/10 p-3">
              <Faisca tamanho={38} />
              <p className="font-semibold">
                <b>Dica:</b> {aberto.itens.reduce((a, b) => (b.kwhMes > a.kwhMes ? b : a)).dica}
              </p>
            </div>
          </div>
        )}
      </Folha>
    </Tela>
  )
}
