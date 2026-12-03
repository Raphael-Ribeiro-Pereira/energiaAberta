import { useState } from 'react'
import { Fan, Plug, Zap } from 'lucide-react'
import { useApp } from '../estado.jsx'
import { brl, brl0, num, pct } from '../lib/formato'
import Tela from '../components/Tela.jsx'
import Folha from '../components/Folha.jsx'
import Icone from '../components/Icone.jsx'
import Dica from '../components/Dica.jsx'
import LinhaAparelho, { fundoDaCor, iconeDaCor } from '../components/LinhaAparelho.jsx'
import DetalheAparelho from '../components/DetalheAparelho.jsx'
import { Participacao, PorAparelho30Dias, Tabela } from './Inicio.jsx'

// Planta da casa vista de cima: cada cômodo "esquenta" (fica mais laranja) conforme gasta mais
const PLANTA = '"quarto banheiro" "sala sala" "cozinha servico"'

export default function Comodos() {
  const { dados: d, calor, modo } = useApp()
  const [abertoId, setAbertoId] = useState(null)
  const [aparelhoId, setAparelhoId] = useState(null)
  const aparelho = d.porAparelho.find((a) => a.id === aparelhoId)
  const ligados = d.porAparelho.filter((a) => a.ligado).length
  const aberto = d.porComodo.find((c) => c.id === abertoId)
  const maior = Math.max(...d.porComodo.map((c) => c.parte)) || 1
  const ranking = d.porComodo.filter(c => !c.semDados).sort((a, b) => b.kwhMes - a.kwhMes)

  return (
    <Tela ampla titulo="Cômodos e aparelhos" subtitulo="Toque num cômodo ou aparelho para ver os detalhes">
      {/* PC: casa à esquerda, aparelhos à direita */}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
      <div>
      <div className="rounded-3xl bg-[var(--parede)] p-[6px] shadow-xl">
        <div className="grid gap-[6px]" style={{ gridTemplateAreas: PLANTA, gridTemplateColumns: 'minmax(0,1.3fr) minmax(0,1fr)' }}>
          {d.porComodo.map((c) => (
            <button
              key={c.id}
              onClick={() => setAbertoId(c.id)}
              style={{ gridArea: c.area, background: `color-mix(in oklab, var(--laranja) ${Math.round((c.parte / maior) * 55)}%, var(--cartao))` }}
              className="relative flex min-w-0 [overflow-wrap:anywhere] min-h-36 flex-col justify-between rounded-xl p-3 text-left transition-transform active:scale-[.98]"
            >
              <span className="flex flex-wrap items-start justify-between gap-1">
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
                <span className="block text-2xl font-black tabular-nums">{c.semDados ? 'Sem dados' : brl0(c.reais)}</span>
                <span className="text-sm font-bold">{!c.semDados && (pct(c.parte) + ' da energia')}</span>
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
        {d.casa && <p className="text-sm text-suave">Estimativas de {d.mesNome}. Os percentuais usam o consumo da fatura como base.</p>}
        <ol className="mt-2 space-y-2">
          {ranking.map((c, i) => (
            <li key={c.id}>
              <button onClick={() => setAbertoId(c.id)} className="flex w-full items-center gap-3 rounded-2xl p-2 text-left hover:bg-fundo-2">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-fundo-2 font-black">{i + 1}º</span>
                <span className="flex-1 text-lg font-extrabold">{c.nome}</span>
                <span className="text-xl font-black tabular-nums">{c.semDados ? 'Sem dados' : brl0(c.reais)}</span>
              </button>
            </li>
          ))}
        </ol>
        <p className="mt-2 text-sm font-semibold text-suave">{d.casa ? 'A linha Casa toda reúne os aparelhos sem cômodo definido.' : 'As luzes da casa foram divididas igualmente entre os cômodos.'}</p>
      </section>

      </div>

      <section className="cartao">
        <h2 className="text-xl font-black">Aparelhos</h2>
        <div className="mt-2 flex flex-wrap gap-2 text-sm font-bold">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-fundo-2 px-3 py-1.5">
            <Plug size={16} aria-hidden="true" /> {d.porAparelho.length} aparelhos
          </span>
          <span className="inline-flex items-center gap-2 rounded-full bg-fundo-2 px-3 py-1.5">
            <span className="size-2.5 animate-pulsar rounded-full bg-amarelo" /> {d.casa ? 'valores por mês' : `${ligados} ligados agora`}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-fundo-2 px-3 py-1.5">
            Em espera: {num(d.fantasmaW)} W · {brl0(d.fantasmaReais)}/mês
          </span>
        </div>
        <ul className="mt-3 space-y-1">
          {d.porAparelho.map((ap) => (
            <li key={ap.id}>
              <LinhaAparelho ap={ap} mostrarKwh={modo === 'completo'} aoTocar={() => setAparelhoId(ap.id)} />
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm font-semibold text-suave">Só a energia, sem as taxas. {d.casa ? 'Estimativa com a sua tarifa' : 'Estimativa com tarifa de exemplo'}: {brl(d.tarifa)} por kWh.</p>
      </section>
      </div>

      {/* estatísticas por aparelho (antes ficavam no Início) */}
      <div className="mt-4 grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <Participacao />
        {modo === 'completo' && !d.casa && (
          <>
            <PorAparelho30Dias />
            <div className="lg:col-span-2">
              <Tabela abrir={setAparelhoId} />
            </div>
          </>
        )}
      </div>

      <Folha aberta={!!aparelho} aoFechar={() => setAparelhoId(null)} titulo={aparelho?.nomeCompleto ?? aparelho?.nome}>
        {aparelho && <DetalheAparelho ap={aparelho} />}
      </Folha>
      <Folha aberta={!!aberto} aoFechar={() => setAbertoId(null)} titulo={aberto?.nome}>
        {aberto && (
          <div className="space-y-3">
            <p className="text-lg font-semibold">
              {aberto.semDados ? 'Cadastre aparelhos para estimar este cômodo.' : <><b className="text-3xl font-black">{brl0(aberto.reais)}</b> por mês · {pct(aberto.parte)} da energia</>}
            </p>
            <ul className="space-y-2">
              {[...aberto.itens]
                .sort((a, b) => b.kwhMes - a.kwhMes)
                .map((ap) => (
                  <li key={ap.id}><button onClick={() => { setAbertoId(null); setAparelhoId(ap.id) }} className="flex w-full items-center gap-3 rounded-2xl bg-fundo-2 p-3 text-left">
                    <span
                      className="vivo grid size-12 shrink-0 place-items-center rounded-xl"
                      style={{ background: fundoDaCor(ap.cor), color: iconeDaCor(ap.cor), '--vezes': ap.ligado ? 'infinite' : undefined }}
                    >
                      <Icone nome={ap.icone} size={26} />
                    </span>
                    <span className="flex-1">
                      <span className="block font-extrabold">{ap.nome}</span>
                      <span className="text-sm font-semibold text-suave">
                        {pct(ap.kwhMes / (aberto.kwhMes || 1))} do cômodo{ap.ligado ? ' · ligado agora' : ''}
                      </span>
                    </span>
                    <span className="text-lg font-black tabular-nums">{brl0(ap.reais)}</span>
                  </button></li>
                ))}
            </ul>
            {!aberto.itens.length && <p className="font-semibold">Nenhum aparelho neste cômodo.</p>}
            {!d.casa && <Dica>{aberto.itens.reduce((a, b) => (b.kwhMes > a.kwhMes ? b : a)).dica}</Dica>}
          </div>
        )}
      </Folha>
    </Tela>
  )
}
