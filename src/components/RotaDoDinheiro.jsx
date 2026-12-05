import { useEffect, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { useApp } from '../estado.jsx'
import { destinosDaConta } from '../lib/conta'
import { brl } from '../lib/formato'
import malha from '../data/mapa-brasil.json'

// Mesma projeção dos contornos simplificados da API de Malhas do IBGE
const projetar = ([lon, lat]) => [(lon + 74) * 10 + 30, (5.5 - lat) * 10 + 24]
const caminho = (pontos) => 'M' + pontos.map((p) => projetar(p).map((n) => n.toFixed(1)).join(' ')).join(' L')
// Recorte do mapa: do Pará ao Paraná, com a Bahia e o Paraguai
const VISTA = { x: 135, y: 55, l: 320, a: 310 }
const PARADA_MS = 3200
const TRECHO_MS = 1500

// Contorno aproximado do Paraguai; os últimos pontos entram no Brasil, que é desenhado por cima
const PARAGUAI = caminho([
  [-58.16, -20.17], [-59.1, -19.3], [-60, -19.3], [-61.75, -19.65], [-62.27, -20.56], [-62.65, -22.24],
  [-61, -23.5], [-60, -24], [-59, -24.5], [-58.3, -24.98], [-57.64, -25.28],
  [-57.6, -25.6], [-57.75, -26.2], [-58.2, -26.65], [-58.6, -27.27],
  [-57.5, -27.42], [-56.7, -27.55], [-55.87, -27.35], [-55.1, -26.8], [-54.7, -26.2], [-54.59, -25.59],
  [-53.8, -24.5], [-54.5, -22.5], [-56.5, -21.2],
]) + 'Z'

// Linhas de alta tensão que trazem a energia de cada fonte até a Grande São Paulo (traçado simplificado)
const LINHAS = {
  belomonte: caminho([[-51.77, -3.12], [-48.6, -9], [-48.3, -15], [-47.4, -20.1], [-46.55, -23.6]]), // linhão Xingu–Estreito (MG)
  eolicas: caminho([[-42.48, -14.07], [-44.2, -17.6], [-47.4, -20.1]]), // do sertão da Bahia até Minas
  itaipu: caminho([[-54.59, -25.41], [-50.6, -24.6], [-47.22, -23.66], [-46.55, -23.6]]), // Foz do Iguaçu → Ibiúna (SP), em corrente contínua
}

// Paradas da rota de exemplo. Cada uma recebe as fatias da conta que "ficam" ali.
// A divisão da geração entre as usinas e o traçado das linhas são ilustrativos.
const PARADAS = [
  { nome: 'Usina de Belo Monte', lugar: 'Pará', ponto: [-51.77, -3.12], ufs: ['15'], linha: 'belomonte', fatias: [['geracao', 0.35], ['bandeira', 0.35]],
    texto: 'Um pedaço da energia vem do rio Xingu, a mais de 2.500 km da sua casa.', garante: 'A usina gerando e cumprindo as regras ambientais no rio.' },
  { nome: 'Parques eólicos', lugar: 'Bahia', ponto: [-42.48, -14.07], ufs: ['29'], linha: 'eolicas', fatias: [['geracao', 0.2], ['bandeira', 0.2]],
    texto: 'Outro pedaço vem do vento do sertão baiano.', garante: 'As turbinas girando e a energia limpa chegando à rede.' },
  { nome: 'Governo federal', lugar: 'Brasília', ponto: [-47.88, -15.79], ufs: ['53'], fatias: [['encargos', 1], ['federal', 1]],
    texto: 'Aqui não passa energia, só dinheiro: PIS, Cofins e os encargos do setor.', garante: 'Tarifa Social, Luz para Todos e o desconto de quem tem renda baixa.' },
  { nome: 'Usina de Itaipu', lugar: 'Paraná e Paraguai', ponto: [-54.59, -25.41], ufs: ['41', 'PY'], linha: 'itaipu', fatias: [['geracao', 0.45], ['bandeira', 0.45]],
    texto: 'A maior parte vem de Itaipu, dividida com o Paraguai. O Brasil compra a energia que sobra para eles.', garante: 'As turbinas da fronteira girando e a compra da parte paraguaia.' },
  { nome: 'Linhões de transmissão', lugar: 'Estreito, MG', ponto: [-47.4, -20.1], ufs: ['17', '52', '31', '35', '41'], linhas: true, fatias: [['transmissao', 1]],
    texto: 'Torres e cabos de alta tensão levam a energia das três usinas até São Paulo.', garante: 'Linhas mantidas e sem apagão no caminho.' },
  { nome: 'Sua cidade', lugar: 'Santo André, SP', ponto: [-46.53, -23.67], ufs: ['35'], fatias: [['distribuicao', 1], ['icms', 1], ['iluminacao', 1], ['outros', 1]],
    texto: 'O resto fica perto de você: a distribuidora, o estado e a prefeitura.', garante: 'Postes e fios da sua rua, luz que volta rápido, ICMS do estado e a rua iluminada.' },
].map((p) => ({ ...p, xy: projetar(p.ponto) }))

const naTela = ([x, y]) => ({ left: `${((x - VISTA.x) / VISTA.l) * 100}%`, top: `${((y - VISTA.y) / VISTA.a) * 100}%` })
// a linha de cada usina acende quando o dinheiro chega nela
const acesa = (id, parada) => parada >= PARADAS.findIndex((p) => p.linha === id)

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
      <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="mapa">
        <div className="relative">
          <svg viewBox={`${VISTA.x} ${VISTA.y} ${VISTA.l} ${VISTA.a}`} className="block w-full" aria-hidden="true">
            <path d={PARAGUAI} className={`mapa-vizinho ${atual.ufs.includes('PY') ? 'mapa-uf-destaque' : ''}`} />
            {Object.entries(malha).map(([uf, contorno]) => (
              <path key={uf} d={contorno} fillRule="evenodd" className={atual.ufs.includes(uf) ? 'mapa-uf mapa-uf-destaque' : 'mapa-uf'} />
            ))}
            <text x="170" y="338" className="mapa-rotulo" fontSize="9">PARAGUAI</text>
            {Object.entries(LINHAS).map(([id, d]) => (
              <g key={id} style={{ '--k': 1.6 }}>
                <path d={d} className="mapa-rota-casca" strokeLinejoin="round" />
                <path d={d} className="mapa-rota-base" strokeLinejoin="round" style={{ opacity: acesa(id, parada) ? 1 : 0.25, transition: 'opacity .8s' }} />
                {/* energia correndo pela linha: forte quando a parada é a dos linhões */}
                {acesa(id, parada) && <path d={d} className="mapa-rota-fluxo" style={{ opacity: atual.linhas || atual.linha === id ? 1 : 0.4 }} />}
              </g>
            ))}
          </svg>

          {paradas.map((p, i) => (
            <button key={p.lugar} type="button" onClick={() => ir(i)} style={naTela(p.xy)}
              aria-label={`${p.nome}, ${p.lugar}: ${brl(p.valor)}`}
              className={`rota-parada ${i <= parada && (i < parada || chegou) ? 'rota-parada-paga' : ''} ${i === parada && chegou ? 'rota-parada-atual' : ''}`}>
              <span className="rota-parada-nome" data-esquerda={p.xy[0] > 330 || undefined}>{p.lugar}</span>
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
            <p className="mt-2 font-semibold"><b>Esse dinheiro garante:</b> {atual.garante}</p>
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
            Rota de exemplo. A energia das usinas se mistura no Sistema Interligado Nacional; a divisão do dinheiro entre os lugares e o traçado das linhas são ilustrativos.
          </p>
        </div>
      </div>
    </section>
  )
}
