import { useEffect, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { useApp } from '../estado.jsx'
import { destinosDaConta } from '../lib/conta'
import { brl } from '../lib/formato'
import malha from '../data/mapa-brasil.json'

// Mesma projeção dos contornos simplificados da API de Malhas do IBGE
const projetar = ([lon, lat]) => [(lon + 74) * 10 + 30, (5.5 - lat) * 10 + 24]
// Recorte do mapa que mostra a rota (do Pará a São Paulo)
const VISTA = { x: 200, y: 80, l: 175, a: 262 }
const UFS = ['15', '17', '52', '53', '31', '35'] // PA, TO, GO, DF, MG, SP: os estados por onde a rota passa
const PARADA_MS = 2200
const TRECHO_MS = 1500

// Paradas da rota de exemplo. Cada uma recebe as fatias da conta que "ficam" ali.
// A transmissão é dividida meio a meio entre os estados cruzados: é uma ilustração, não um dado real.
const PARADAS = [
  { nome: 'Usina de Belo Monte', lugar: 'Pará', ponto: [-51.77, -3.12], fatias: [['geracao', 1], ['bandeira', 1]], texto: 'Paga a usina que gerou a sua energia.' },
  { nome: 'Linhas de transmissão', lugar: 'Tocantins', ponto: [-48.33, -10.18], fatias: [['transmissao', 0.5]], texto: 'Paga as torres e os cabos de alta tensão que cruzam o estado.' },
  { nome: 'Governo federal', lugar: 'Brasília', ponto: [-47.88, -15.79], fatias: [['encargos', 1], ['federal', 1]], texto: 'PIS, Cofins e os encargos do setor, que bancam programas como a Tarifa Social.' },
  { nome: 'Linhas de transmissão', lugar: 'Minas Gerais', ponto: [-45.4, -18.9], fatias: [['transmissao', 0.5]], texto: 'Mais cabos de alta tensão no caminho até São Paulo.' },
  { nome: 'Distribuidora', lugar: 'Campinas, SP', ponto: [-47.06, -22.91], fatias: [['distribuicao', 1]], texto: 'Subestação, postes e fios até a sua rua, mais leitura e atendimento.' },
  { nome: 'Sua casa', lugar: 'Santo André, SP', ponto: [-46.53, -23.67], fatias: [['icms', 1], ['iluminacao', 1], ['outros', 1]], texto: 'Aqui entram o ICMS do estado e a iluminação pública da prefeitura.' },
].map((p) => ({ ...p, xy: projetar(p.ponto) }))

// Distância de cada parada desde o começo da rota (a rota é feita de trechos retos)
const ACUMULADO = PARADAS.reduce((lista, p, i) => [...lista, i ? lista[i - 1] + Math.hypot(p.xy[0] - PARADAS[i - 1].xy[0], p.xy[1] - PARADAS[i - 1].xy[1]) : 0], [])
const naTela = ([x, y]) => ({ left: `${((x - VISTA.x) / VISTA.l) * 100}%`, top: `${((y - VISTA.y) / VISTA.a) * 100}%` })
const ROTA = 'M' + PARADAS.map((p) => p.xy.join(' ')).join(' L')

export default function RotaDoDinheiro() {
  const { dados: d } = useApp()
  // Em "Minha casa" usa os valores digitados com a divisão de exemplo (ilustrativa)
  const fatias = Object.fromEntries(destinosDaConta({ ...d, casa: null }).map((x) => [x.id, x]))
  const paradas = PARADAS.map((p) => {
    const itens = p.fatias.filter(([id]) => fatias[id]).map(([id, parte]) => ({ nome: fatias[id].nome, valor: fatias[id].valor * parte }))
    return { ...p, itens, valor: itens.reduce((s, i) => s + i.valor, 0) }
  })
  const total = paradas.reduce((s, p) => s + p.valor, 0)

  const [parada, setParada] = useState(0) // a última parada alcançada
  const [tocando, setTocando] = useState(true)
  const [chegou, setChegou] = useState(false)
  const [pular, setPular] = useState(false) // true = muda de parada sem animar (toque na lista ou recomeço)

  // A moeda anda em linha reta até a parada (transição CSS) e "chega" quando o trecho termina
  useEffect(() => {
    setChegou(false)
    const t = setTimeout(() => setChegou(true), pular || matchMedia('(prefers-reduced-motion: reduce)').matches ? 50 : TRECHO_MS)
    return () => clearTimeout(t)
  }, [parada, pular])

  const fim = parada === paradas.length - 1

  // Tocando: espera na parada (o balão fica visível) e segue para a próxima
  useEffect(() => {
    if (!tocando || !chegou || fim) return
    const t = setTimeout(() => { setPular(false); setParada((p) => p + 1) }, PARADA_MS)
    return () => clearTimeout(t)
  }, [tocando, chegou, fim])

  const atual = paradas[parada]
  const acumulado = paradas.slice(0, parada + 1).reduce((soma, p) => soma + p.valor, 0)
  const animacao = pular ? 'none' : `all ${TRECHO_MS}ms ease-in-out`
  const ir = (i) => { setTocando(false); setPular(true); setParada(i) }
  const recomecar = () => { setPular(true); setParada(0); setTocando(true) }

  return (
    <section className="cartao overflow-hidden !p-0" aria-label="Caminho do dinheiro da sua conta">
      <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="mapa relative">
          <svg viewBox={`${VISTA.x} ${VISTA.y} ${VISTA.l} ${VISTA.a}`} className="block w-full" aria-hidden="true">
            {Object.entries(malha).map(([uf, contorno]) => (
              <path key={uf} d={contorno} fillRule="evenodd" className={UFS.includes(uf) ? 'mapa-uf mapa-uf-destaque' : 'mapa-uf'} />
            ))}
            <path d={ROTA} className="mapa-rota-casca" style={{ '--k': 2.4 }} strokeLinejoin="round" />
            <path d={ROTA} className="mapa-rota-base" style={{ '--k': 2.4 }} strokeLinejoin="round" />
            {/* cabo aceso atrás da moeda */}
            <path d={ROTA} className="mapa-rota-acesa" pathLength={ACUMULADO.at(-1)} strokeLinejoin="round"
              style={{ '--k': 2.4, strokeDasharray: `${ACUMULADO[parada]} ${ACUMULADO.at(-1)}`, transition: animacao }} />
          </svg>

          {paradas.map((p, i) => (
            <button key={p.lugar} type="button" onClick={() => ir(i)} style={naTela(p.xy)}
              aria-label={`${p.nome}, ${p.lugar}: ${brl(p.valor)}`}
              className={`rota-parada ${i <= parada && (i < parada || chegou) ? 'rota-parada-paga' : ''} ${i === parada && chegou ? 'rota-parada-atual' : ''}`}>
              <span className="rota-parada-nome" data-esquerda={p.xy[0] > 300 || undefined}>{p.lugar}</span>
            </button>
          ))}

          {/* a moeda: some um pouco ao "entrar" na parada e o balão conta quanto ficou ali */}
          <span aria-hidden="true" className={`rota-moeda ${chegou ? 'rota-moeda-dentro' : ''}`} style={{ ...naTela(PARADAS[parada].xy), transition: pular ? 'none' : `left ${TRECHO_MS}ms ease-in-out, top ${TRECHO_MS}ms ease-in-out, scale .35s, opacity .35s` }}>R$</span>
          {chegou && (
            <span key={parada} className="rota-balao" data-esquerda={atual.xy[0] > 290 || undefined} style={naTela(atual.xy)} aria-hidden="true">
              <b>{brl(atual.valor)}</b> ficou aqui
            </span>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-3 p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <button type="button" onClick={fim && chegou ? recomecar : () => setTocando(!tocando)} aria-label={fim && chegou ? 'Ver de novo' : tocando ? 'Pausar' : 'Continuar'}
              className="grid size-12 shrink-0 place-items-center rounded-full bg-amarelo text-[#1E2226]">
              {fim && chegou ? <RotateCcw size={20} aria-hidden="true" /> : tocando ? <Pause size={20} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}
            </button>
            <p className="min-w-0 flex-1 leading-tight">
              <span className="block text-sm font-bold text-suave">Parada {parada + 1} de {paradas.length}</span>
              <span className="block font-extrabold">{atual.nome} · {atual.lugar}</span>
            </p>
            <p className="text-right leading-tight">
              <span className="block text-sm font-bold text-suave">Até aqui</span>
              <b className="text-lg tabular-nums">{brl(acumulado)}</b>
            </p>
          </div>

          <div aria-live="polite" className="rounded-2xl bg-fundo-2 p-4">
            <p className="text-3xl font-black tabular-nums">{brl(atual.valor)}</p>
            <p className="mt-1 font-semibold text-suave">{atual.texto}</p>
            <ul className="mt-2 text-sm">
              {atual.itens.map((i) => (
                <li key={i.nome} className="flex justify-between gap-2 border-t border-borda py-1.5 first:border-0">
                  <span>{i.nome}</span><b className="tabular-nums">{brl(i.valor)}</b>
                </li>
              ))}
            </ul>
          </div>

          <ol className="text-sm">
            {paradas.map((p, i) => (
              <li key={p.lugar}>
                <button type="button" onClick={() => ir(i)} aria-current={i === parada ? 'step' : undefined}
                  className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left ${i === parada ? 'bg-fundo-2 font-bold' : ''} ${i > parada ? 'text-suave' : ''}`}>
                  <span className={`size-2.5 shrink-0 rounded-full ${i <= parada ? 'bg-amarelo' : 'bg-borda'}`} />
                  <span className="flex-1">{p.lugar}</span>
                  <span className="tabular-nums">{brl(p.valor)}</span>
                </button>
              </li>
            ))}
          </ol>
          <p className="flex justify-between border-t border-borda pt-2 font-bold">
            <span>Total da conta</span><span className="tabular-nums">{brl(total)}</span>
          </p>
          <p className="text-xs font-semibold text-suave">
            Rota de exemplo. A energia se mistura no Sistema Interligado Nacional, e a divisão do dinheiro entre os lugares é ilustrativa.
          </p>
        </div>
      </div>
    </section>
  )
}
