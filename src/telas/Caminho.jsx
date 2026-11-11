import { Fragment, useEffect, useRef, useState } from 'react'
import { Coins, HandCoins, Play, RotateCcw, Zap } from 'lucide-react'
import { useApp } from '../estado.jsx'
import { calcularConta } from '../lib/conta'
import { brl } from '../lib/formato'
import rota from '../data/rota.json'
import Tela from '../components/Tela.jsx'
import Segmentos from '../components/Segmentos.jsx'
import Icone from '../components/Icone.jsx'
import MapaEnergia from '../components/MapaEnergia.jsx'
import { fundoDaCor, iconeDaCor } from '../components/LinhaAparelho.jsx'

// Caminho da energia: de onde ela vem (usinas) e pra onde vai o dinheiro da conta
export default function Caminho() {
  const { sub, ir } = useApp()
  const aba = sub === 'dinheiro' ? 'dinheiro' : 'energia'
  return (
    <Tela titulo="Caminho da energia" subtitulo="Da usina até a sua tomada (simulação)" voltar="mais" ampla={aba === 'energia'}>
      <Segmentos
        cheio
        rotulo="O que ver"
        valor={aba}
        aoMudar={(id) => ir(id === 'dinheiro' ? 'caminho/dinheiro' : 'caminho', true)}
        opcoes={[
          { id: 'energia', nome: 'De onde vem', Icone: Zap },
          { id: 'dinheiro', nome: 'Pra onde vai o R$', Icone: HandCoins },
        ]}
      />
      <div className="mt-4">{aba === 'energia' ? <MapaEnergia /> : <ParaOndeVai />}</div>
    </Tela>
  )
}

function Parada({ icone, titulo, texto, destaque, cor, ativo = false, children }) {
  return (
    <div className={`cartao flex animate-entrar items-start gap-4 transition-all duration-300 ${ativo ? 'scale-[1.03] ring-4 ring-amarelo' : ''}`}>
      <span className="grid size-14 shrink-0 place-items-center rounded-2xl" style={{ background: fundoDaCor(cor), color: iconeDaCor(cor) }}>
        <Icone nome={icone} size={30} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 className="text-xl leading-tight font-black">{titulo}</h3>
          {destaque}
        </div>
        <p className="mt-1 font-semibold text-suave">{texto}</p>
        {children}
      </div>
    </div>
  )
}

// ---------- Pra onde vai o dinheiro ----------
function ParaOndeVai() {
  const { dados: d } = useApp()
  const etapas = rota.dinheiro
  const { energia: valor } = calcularConta(d)
  const [passo, setPasso] = useState(-1) // -1 = parado · 0 a 4 = parada da vez · 5 = terminou
  const paradas = useRef([])

  // Anda uma parada a cada 1,4 s e rola a tela até ela
  useEffect(() => {
    if (passo < 0 || passo >= etapas.length) return
    paradas.current[passo]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    const t = setTimeout(() => setPasso((p) => p + 1), 1400)
    return () => clearTimeout(t)
  }, [passo, etapas.length])

  const rodando = passo >= 0 && passo < etapas.length
  const visivel = (i) => passo === -1 || passo >= etapas.length || i <= passo

  return (
    <div className="space-y-4">
      <section className="cartao">
        <p className="text-lg font-semibold">
          Dos <b className="font-black">{brl(valor)}</b> de energia da sua conta de {d.mesAnteriorNome}, para onde vai cada pedaço?
        </p>
        <div className="mt-3 flex h-8 overflow-hidden rounded-full bg-fundo-2">
          {etapas.map((e, i) => (
            <div key={e.id} title={e.nome} className="h-full transition-[width] duration-700 ease-out" style={{ width: visivel(i) ? `${e.pct}%` : '0%', background: e.cor }} />
          ))}
        </div>
        <button onClick={() => setPasso(0)} disabled={rodando} className="botao mt-4 w-full bg-amarelo text-lg text-[#1E2226]">
          {passo >= etapas.length ? <RotateCcw size={22} aria-hidden="true" /> : <Play size={22} fill="currentColor" aria-hidden="true" />}
          {passo >= etapas.length ? 'Ver de novo' : rodando ? 'Seguindo o dinheiro…' : 'Seguir o dinheiro'}
        </button>
      </section>

      <ol aria-label="Divisão do dinheiro da conta">
        <li>
          <Parada
            icone="House"
            titulo="Você paga a conta"
            texto="O dinheiro sai da sua casa e vai sendo dividido pelo caminho."
            cor="var(--amarelo)"
            destaque={<b className="text-xl font-black tabular-nums">{brl(valor)}</b>}
          />
        </li>
        {etapas.map((e, i) => (
          <Fragment key={e.id}>
            <li>
              <div aria-hidden="true" className="fluxo-dinheiro mx-auto h-12 w-6" />
            </li>
            <li
              ref={(el) => {
                paradas.current[i] = el
              }}
            >
              <Parada
                icone={e.icone}
                titulo={e.nome}
                texto={e.texto}
                cor={e.cor}
                ativo={passo === i}
                destaque={
                  <span className="text-right">
                    <b className="block text-xl font-black tabular-nums">{brl((valor * e.pct) / 100)}</b>
                    <span className="text-sm font-bold text-suave">{e.pct}% da conta</span>
                  </span>
                }
              >
                {passo === i && (
                  <span className="mt-2 flex gap-1" aria-hidden="true">
                    {[0, 1, 2].map((k) => (
                      <Coins key={k} size={26} className="animate-moeda" style={{ animationDelay: `${k * 0.15}s`, color: iconeDaCor('var(--amarelo)') }} />
                    ))}
                  </span>
                )}
              </Parada>
            </li>
          </Fragment>
        ))}
      </ol>
      <p className="text-sm font-semibold text-suave">Proporções ilustrativas (exemplo). Os valores reais variam conforme a distribuidora e são aprovados pela ANEEL.</p>
    </div>
  )
}
