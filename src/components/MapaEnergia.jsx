import { useEffect, useRef, useState } from 'react'
import { Coins, MapPin, Pause, Play, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react'
import { useApp } from '../estado.jsx'
import { etapasDoCaminho } from '../lib/conta'
import { brl } from '../lib/formato'
import malha from '../data/mapa-brasil.json'
import rota from '../data/rota.json'
import fatura from '../data/fatura.json'
import Icone from './Icone.jsx'
import NumeroAnimado from './NumeroAnimado.jsx'

const LARGURA = 500
const ALTURA = 448
const MARGEM_X = 46 // folga em volta da rota quando a câmera aproxima
const MARGEM_Y = 58 // maior na vertical: cabem os nomes acima e abaixo dos pontos
const ZOOM_MAXIMO = 2.6
const ULTIMA = 3 // etapas: 0 geração · 1 transmissão · 2 distribuição · 3 sua casa
const SUBESTACAO = 0.78 // trecho da rota onde a transmissão vira distribuição
const INTERIOR = [290, 230] // as linhas fazem a curva para dentro do país, não pelo mar
const NOME_PARAGUAI = [178, 307] // onde fica escrito "PARAGUAI" no mapa
const SIGLAS = {
  11: 'RO', 12: 'AC', 13: 'AM', 14: 'RR', 15: 'PA', 16: 'AP', 17: 'TO', 21: 'MA', 22: 'PI', 23: 'CE', 24: 'RN', 25: 'PB', 26: 'PE',
  27: 'AL', 28: 'SE', 29: 'BA', 31: 'MG', 32: 'ES', 33: 'RJ', 35: 'SP', 41: 'PR', 42: 'SC', 43: 'RS', 50: 'MS', 51: 'MT', 52: 'GO', 53: 'DF',
}

// Mesma projeção usada nos contornos simplificados da API de Malhas do IBGE.
const projetar = ([longitude, latitude]) => [(longitude + 74) * 10 + 30, (5.5 - latitude) * 10 + 24]
const distancia = ([x1, y1], [x2, y2]) => Math.hypot(x1 - x2, y1 - y2)

// Contorno aproximado do Paraguai (longitude, latitude). Os 3 últimos pontos ficam dentro do
// Brasil de propósito: os estados são desenhados por cima e escondem a sobra, sem deixar fresta.
const PARAGUAI =
  'M' +
  [
    [-58.16, -20.17], [-59.1, -19.3], [-60, -19.3], [-61.75, -19.65], [-62.27, -20.56], [-62.65, -22.24], // fronteira com a Bolívia
    [-61, -23.5], [-60, -24], [-59, -24.5], [-58.3, -24.98], [-57.64, -25.28], // rio Pilcomayo
    [-57.6, -25.6], [-57.75, -26.2], [-58.2, -26.65], [-58.6, -27.27], // rio Paraguai
    [-57.5, -27.42], [-56.7, -27.55], [-55.87, -27.35], [-55.1, -26.8], [-54.7, -26.2], [-54.59, -25.59], // rio Paraná até Foz
    [-53.8, -24.5], [-54.5, -22.5], [-56.5, -21.2],
  ]
    .map(projetar)
    .map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(' ') +
  'Z'

// Onde escrever a sigla de cada estado: a média dos pontos do contorno
const CENTROS = Object.entries(malha).map(([uf, contorno]) => {
  const n = contorno.match(/-?\d+(\.\d+)?/g).map(Number)
  let x = 0
  let y = 0
  for (let i = 0; i < n.length; i += 2) {
    x += n[i]
    y += n[i + 1]
  }
  return { uf, x: x / (n.length / 2), y: y / (n.length / 2) }
})

// Curva da usina até a casa + função que dá o ponto de qualquer trecho (0 = usina, 1 = casa)
function tracar(origem, destino) {
  const [x1, y1] = origem
  const [x2, y2] = destino
  const meio = [(x1 + x2) / 2, (y1 + y2) / 2]
  const desvio = [(y2 - y1) * 0.16, (x1 - x2) * 0.16] // perpendicular à reta
  const [cx, cy] = [1, -1]
    .map((lado) => [meio[0] + lado * desvio[0], meio[1] + lado * desvio[1]])
    .sort((a, b) => distancia(a, INTERIOR) - distancia(b, INTERIOR))[0]
  return {
    d: `M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`,
    em: (t) => [(1 - t) ** 2 * x1 + 2 * (1 - t) * t * cx + t * t * x2, (1 - t) ** 2 * y1 + 2 * (1 - t) * t * cy + t * t * y2],
  }
}

// "Câmera": zoom e canto da área visível para todos os pontos caberem na tela, com folga
function enquadrar(pontos) {
  const [xs, ys] = [0, 1].map((eixo) => pontos.map((ponto) => ponto[eixo]))
  const [esquerda, direita, cima, baixo] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const k = Math.max(1, Math.min(ZOOM_MAXIMO, LARGURA / (direita - esquerda + 2 * MARGEM_X), ALTURA / (baixo - cima + 2 * MARGEM_Y)))
  const canto = (meio, tamanho) => Math.min(Math.max(meio - tamanho / k / 2, 0), tamanho - tamanho / k)
  return { k, x0: canto((esquerda + direita) / 2, LARGURA), y0: canto((cima + baixo) / 2, ALTURA) }
}

const CASA = rota.caminho.at(-1)
const PONTO_CASA = projetar(CASA.mapa.coordenadas)
const FONTES = rota.fontes.map((fonte) => {
  const ponto = projetar(fonte.mapa.coordenadas)
  return { ...fonte, ponto, rota: tracar(ponto, PONTO_CASA) }
})

// A energia da SUA distribuidora: de quais fontes ela compra (mistura simulada, em rota.json)
export const MIX = rota.distribuidora.mix
export const nomeDoMix = (ids = MIX) => ids.map((id) => rota.fontes.find((f) => f.id === id).nomeCurto).join(' + ')

// Onde ficam as "barreiras" na rota (0 = usina, 1 = casa): em cada uma, um pedaço do dinheiro fica
const BARREIRAS = [0, 0.42, SUBESTACAO, 1]

export default function MapaEnergia() {
  const { dados } = useApp()
  const [selecao, setSelecao] = useState(MIX) // fontes cuja rota aparece acesa
  const [etapa, setEtapa] = useState(0)
  const [seguindo, setSeguindo] = useState(false)
  const [aproximado, setAproximado] = useState(true) // true = câmera na rota · false = Brasil todo
  const [t, setT] = useState(0) // onde a moedinha está na rota (0 a 1)
  const tAtual = useRef(0)

  const escolhidas = FONTES.filter((f) => selecao.includes(f.id))
  // a moedinha anda pela rota mais longa: assim as barreiras ficam bem separadas
  const fonte = escolhidas.reduce((a, b) => (distancia(b.ponto, PONTO_CASA) > distancia(a.ponto, PONTO_CASA) ? b : a))
  const minhaDistribuidora = selecao.join() === MIX.join()
  const custos = etapasDoCaminho(dados)
  const total = custos.at(-1).acumulado
  const etapas = [
    {
      id: 'geracao',
      nome: 'Geração',
      titulo: escolhidas.map((f) => f.nome).join(' + '),
      icone: fonte.icone,
      texto: minhaDistribuidora
        ? `A ${fatura.distribuidora} compra a energia que chega na sua casa de ${nomeDoMix().toLowerCase()} (mistura simulada).`
        : fonte.texto,
      local: escolhidas.map((f) => f.mapa.local).join(' · '),
      onde: 'na usina',
    },
    ...rota.caminho.map(({ id, nome, icone, texto, mapa, onde }) => ({ id, nome, titulo: nome, icone, texto, local: mapa.local, onde })),
  ].map((item, i) => ({ ...item, ...custos[i] }))
  const atual = etapas[etapa]
  const paises = [...new Set(escolhidas.flatMap((f) => f.paises))]

  const veioDoParaguai = paises.includes('PY')
  // De perto, a câmera mostra as rotas inteiras (e o nome do Paraguai, quando a energia vem de lá)
  const { k, x0, y0 } = aproximado
    ? enquadrar([...escolhidas.map((f) => f.ponto), PONTO_CASA, ...(veioDoParaguai ? [[NOME_PARAGUAI[0] - 8, NOME_PARAGUAI[1]]] : [])])
    : { k: 1, x0: 0, y0: 0 }
  const naTela = ([x, y]) => ({ left: `${(((x - x0) * k) / LARGURA) * 100}%`, top: `${(((y - y0) * k) / ALTURA) * 100}%` })
  const visivel = ([x, y]) => x >= x0 && x <= x0 + LARGURA / k && y >= y0 && y <= y0 + ALTURA / k
  const tamanhoRotulo = { transform: `scale(${1 / Math.sqrt(k)})` } // os nomes crescem menos que o mapa
  const chegou = Math.abs(t - BARREIRAS[etapa]) < 0.002

  // A moedinha desliza até a barreira da etapa atual
  useEffect(() => {
    const de = tAtual.current
    const para = BARREIRAS[etapa]
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      tAtual.current = para
      setT(para)
      return
    }
    let quadro
    let inicio
    const passo = (agora) => {
      inicio ??= agora
      const p = Math.min(1, (agora - inicio) / 1100)
      const v = de + (para - de) * (1 - (1 - p) ** 3)
      tAtual.current = v
      setT(v)
      if (p < 1) quadro = requestAnimationFrame(passo)
    }
    quadro = requestAnimationFrame(passo)
    return () => cancelAnimationFrame(quadro)
  }, [etapa, selecao])

  // Tocando: avança uma barreira a cada 2,2 s (dá tempo de ler quanto ficou ali)
  useEffect(() => {
    if (!seguindo) return
    const tempo = setTimeout(() => {
      setEtapa(etapa + 1)
      if (etapa + 1 === ULTIMA) setSeguindo(false)
    }, 2200)
    return () => clearTimeout(tempo)
  }, [etapa, seguindo])

  function selecionar(indice) {
    setSeguindo(false)
    setEtapa(indice)
  }

  function escolher(ids) {
    tAtual.current = 0
    setT(0)
    setSelecao(ids)
    setAproximado(true)
    selecionar(0)
  }

  function seguir() {
    if (seguindo) return setSeguindo(false)
    if (etapa >= ULTIMA) {
      tAtual.current = 0
      setEtapa(0)
    }
    setAproximado(true)
    setSeguindo(true)
  }

  const fichas = [
    { ids: MIX, nome: `Sua distribuidora: ${nomeDoMix()}`, icone: 'UtilityPole' },
    ...FONTES.map((f) => ({ ids: [f.id], nome: f.nome, icone: f.icone, pct: f.participacao })),
  ]

  return (
    <section className="cartao overflow-hidden !p-0" aria-label="Mapa do caminho da energia">
      <header className="border-b border-borda px-4 pt-3 pb-3 sm:px-5">
        <h2 id="mapa-fontes" className="text-sm font-bold text-suave">
          De onde vem a energia (mistura simulada)
        </h2>
        <div role="group" aria-labelledby="mapa-fontes" className="-mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
          {fichas.map(({ ids, nome, icone, pct }) => {
            const ativa = selecao.join() === ids.join()
            return (
              <button
                key={ids.join()}
                type="button"
                aria-pressed={ativa}
                onClick={() => escolher(ids)}
                className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border-2 px-3.5 text-sm font-extrabold transition-colors ${
                  ativa ? 'border-marca bg-marca-clara text-texto' : 'border-borda text-suave'
                }`}
              >
                <Icone nome={icone} size={18} /> {nome} {pct && <span className="tabular-nums opacity-75">{pct}%</span>}
              </button>
            )
          })}
        </div>
      </header>

      <div className="grid md:grid-cols-[1.25fr_1fr]">
        <div className="mapa flex min-w-0 flex-col">
          <div className="relative mx-auto w-full max-w-[560px] overflow-hidden">
            <svg viewBox={`0 0 ${LARGURA} ${ALTURA}`} className="block w-full" aria-hidden="true">
              <g className="mapa-camera" style={{ transform: `translate(${-x0 * k}px, ${-y0 * k}px) scale(${k})`, '--k': k }}>
                <path className="mapa-vizinho" d={PARAGUAI} data-destaque={veioDoParaguai || undefined} />
                {Object.entries(malha).map(([uf, contorno]) => (
                  <path
                    key={uf}
                    d={contorno}
                    fillRule="evenodd"
                    className={escolhidas.some((f) => f.mapa.uf === uf) || uf === CASA.mapa.uf ? 'mapa-uf mapa-uf-destaque' : 'mapa-uf'}
                  />
                ))}

                {/* de perto, as siglas dos estados entram no lugar do nome do país */}
                <text className="mapa-rotulo" x="156" y="113" fontSize="13" style={{ ...tamanhoRotulo, opacity: k > 1.2 ? 0 : 1 }}>BRASIL</text>
                <text className="mapa-rotulo" x={NOME_PARAGUAI[0]} y={NOME_PARAGUAI[1]} fontSize="11.5" style={tamanhoRotulo}>PARAGUAI</text>
                <text className="mapa-rotulo" x="440" y="200" fontSize="9.5" style={tamanhoRotulo}>
                  OCEANO<tspan x="440" dy="12">ATLÂNTICO</tspan>
                </text>
                {CENTROS.map(({ uf, x, y }) => (
                  <text key={uf} className="mapa-rotulo" x={x} y={y} fontSize="10.5" dominantBaseline="middle" style={{ ...tamanhoRotulo, opacity: k > 1.2 ? 0.6 : 0 }}>
                    {SIGLAS[uf]}
                  </text>
                ))}

                {FONTES.filter((f) => !selecao.includes(f.id)).map(({ id, rota: outra }) => (
                  <path key={id} className="mapa-linha" d={outra.d} />
                ))}
                {escolhidas.map(({ id, rota: r }) => (
                  <g key={id}>
                    <path className="mapa-rota-casca" d={r.d} />
                    <path className="mapa-rota-base" d={r.d} />
                    {/* a rota acende atrás da moedinha */}
                    <path className="mapa-rota-acesa" d={r.d} pathLength="100" style={{ strokeDasharray: `${t * 100} 100`, transition: 'none' }} />
                  </g>
                ))}
              </g>
            </svg>

            <div role="group" aria-label="Pontos do mapa">
              {escolhidas.map(({ id, nome, icone, ponto }) => (
                <button
                  key={id}
                  type="button"
                  className="mapa-pino"
                  style={naTela(ponto)}
                  aria-label={`${nome}: etapa 1, geração`}
                  aria-pressed={etapa === 0}
                  tabIndex={visivel(ponto) ? 0 : -1}
                  onClick={() => selecionar(0)}
                >
                  <Icone nome={icone} size={19} />
                  <span aria-hidden="true" className="mapa-pino-rotulo" data-acima={ponto[1] < PONTO_CASA[1] - 10 || undefined}>
                    {nome}
                  </span>
                </button>
              ))}
              {/* barreiras: transmissão e distribuição (subestação) */}
              {[1, 2].map((i) => (
                <button
                  key={i}
                  type="button"
                  className="mapa-barreira"
                  style={naTela(fonte.rota.em(BARREIRAS[i]))}
                  aria-label={`${etapas[i].nome}: etapa ${i + 1}`}
                  data-passou={t >= BARREIRAS[i] - 0.002 || undefined}
                  onClick={() => selecionar(i)}
                >
                  <Icone nome={etapas[i].icone} size={14} />
                </button>
              ))}
              <button
                type="button"
                className="mapa-pino"
                style={naTela(PONTO_CASA)}
                aria-label="Sua casa: etapa 4"
                data-casa
                data-aceso={(etapa === ULTIMA && chegou) || undefined}
                onClick={() => selecionar(ULTIMA)}
              >
                <Icone nome={CASA.icone} size={19} />
                <span aria-hidden="true" className="mapa-pino-rotulo">
                  {CASA.nome}
                </span>
              </button>

              {/* a moedinha que carrega o dinheiro da conta pelo caminho */}
              <span aria-hidden="true" className="mapa-moeda" style={naTela(fonte.rota.em(t))}>
                <Coins size={16} />
                {chegou && (
                  <span key={`${etapa}-${selecao.join()}`} className="mapa-moeda-balao" data-lado={parseFloat(naTela(fonte.rota.em(t)).left) > 55 ? "esquerda" : undefined}>
                    <b>{brl(atual.valor)}</b> ficou {atual.onde}
                  </span>
                )}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setAproximado(!aproximado)}
              aria-label={aproximado ? 'Ver o Brasil todo' : 'Aproximar da rota'}
              title={aproximado ? 'Ver o Brasil todo' : 'Aproximar da rota'}
              className="absolute right-3 bottom-3 grid size-10 place-items-center rounded-full border border-white/25 bg-[#0B1E26]/90 text-white focus-visible:outline-white"
            >
              {aproximado ? <ZoomOut size={18} aria-hidden="true" /> : <ZoomIn size={18} aria-hidden="true" />}
            </button>
          </div>

          {/* "Taxímetro": a conta vai somando a cada barreira */}
          <div className="mt-auto border-t border-white/15 px-3 py-3 sm:px-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={seguir}
                aria-label={seguindo ? 'Pausar' : 'Seguir o dinheiro'}
                className="botao min-h-12 shrink-0 bg-[var(--mapa-energia)] px-3.5 text-[#1E2226] focus-visible:outline-white sm:px-5"
              >
                {seguindo ? <Pause size={20} aria-hidden="true" /> : etapa === ULTIMA ? <RotateCcw size={20} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}
                <span className="hidden sm:inline">{seguindo ? 'Pausar' : etapa === ULTIMA ? 'Ver de novo' : 'Seguir o dinheiro'}</span>
              </button>
              <p className="min-w-0 flex-1 leading-tight">
                <span className="block text-xs font-bold text-[var(--mapa-texto)]">
                  Etapa {etapa + 1} de {etapas.length}
                </span>
                <span className="block truncate font-extrabold">{atual.nome}</span>
              </p>
              <p className="shrink-0 text-right leading-tight">
                <span className="block text-xs font-bold text-[var(--mapa-texto)]">Conta até aqui</span>
                <b className="text-xl font-black text-[var(--mapa-energia)]">
                  <NumeroAnimado valor={atual.acumulado} formatar={brl} />
                </b>
              </p>
            </div>
            <div aria-hidden="true" className="mt-3 flex gap-0.5">
              {etapas.map(({ id, valor }, i) => (
                <span key={id} className="h-2 overflow-hidden rounded-full bg-white/15" style={{ width: `${(valor / total) * 100}%` }}>
                  <span className="block h-full bg-[var(--mapa-energia)] transition-[width] duration-700" style={{ width: i <= etapa ? '100%' : '0%' }} />
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-4 border-t border-borda p-4 sm:p-5 md:border-t-0 md:border-l">
          <p className="text-sm font-bold text-suave">
            Toque em <Play size={15} aria-label="tocar" className="-mt-0.5 inline" /> e siga a moedinha: em cada barreira, uma parte do seu dinheiro fica para trás.
          </p>

          <ol aria-label="Etapas do caminho e quanto do seu dinheiro ficou em cada uma">
            {etapas.map(({ id, nome, icone, valor }, i) => (
              <li key={id} className="relative">
                {i < ULTIMA && (
                  <span aria-hidden="true" className={`absolute top-[3.125rem] -bottom-1.5 left-[calc(1.375rem-1px)] w-0.5 transition-colors ${i < etapa ? 'bg-amarelo' : 'bg-borda'}`} />
                )}
                <button type="button" aria-current={i === etapa ? 'step' : undefined} onClick={() => selecionar(i)} className="relative flex w-full items-center gap-3 rounded-xl py-1.5 text-left">
                  <span
                    className={`grid size-11 shrink-0 place-items-center rounded-full border-2 transition-colors ${
                      i <= etapa ? 'border-amarelo bg-amarelo text-[#1E2226]' : 'border-borda bg-cartao text-suave'
                    } ${i === etapa ? 'shadow-[0_0_0_4px_color-mix(in_srgb,var(--amarelo)_30%,transparent)]' : ''}`}
                  >
                    <Icone nome={icone} size={20} />
                  </span>
                  <span className="min-w-0 flex-1 leading-tight">
                    <span className="block text-xs font-bold text-suave">Etapa {i + 1}</span>
                    <span className={`block ${i === etapa ? 'font-black' : 'font-bold'}`}>{nome}</span>
                  </span>
                  <span className="shrink-0 font-extrabold tabular-nums">{brl(valor)}</span>
                </button>
              </li>
            ))}
          </ol>
          <div className="flex items-center justify-between gap-2 border-t border-borda pt-3">
            <span className="text-sm font-extrabold">Sua conta de {dados.mesAnteriorNome} · exemplo</span>
            <b className="shrink-0 text-lg tabular-nums">{brl(total)}</b>
          </div>

          <div aria-live={seguindo ? 'off' : 'polite'} className="min-w-0 rounded-2xl bg-fundo-2 p-4">
            <p className="text-xs font-black tracking-[.1em] text-marca uppercase">
              Etapa {etapa + 1} de {etapas.length} · {atual.nome}
            </p>
            <h3 className="mt-1 text-xl leading-tight font-black">{atual.titulo}</h3>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-extrabold text-suave">
              <MapPin size={15} aria-hidden="true" className="shrink-0" /> {atual.local}
            </p>
            {etapa === 0 && (
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-cartao px-2.5 py-1 text-sm font-extrabold">
                {paises.map((pais) => (
                  <Bandeira key={pais} pais={pais} />
                ))}
                {paises.length > 1 ? 'Vem do Brasil e do Paraguai' : 'Feita no Brasil'}
              </p>
            )}
            <p className="mt-2 text-sm font-semibold text-suave">{atual.texto}</p>
            <dl className="mt-3 divide-y divide-borda rounded-xl bg-cartao px-3">
              {atual.itens.map(({ nome, valor }) => (
                <div key={nome} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <dt className="font-bold">{nome}</dt>
                  <dd className="shrink-0 font-black tabular-nums">{brl(valor)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      <footer className="border-t border-borda bg-fundo-2 px-4 py-3 text-xs font-semibold text-suave sm:px-5">
        As fontes se misturam no Sistema Interligado Nacional. A mistura da distribuidora, a rota e os valores são ilustrativos.
        {' '}<a className="font-extrabold text-marca underline" href="https://www.gov.br/mme/pt-br/assuntos/secretarias/secretaria-nacional-energia-eletrica/mais-noticias/entenda-cada-item-cobrado-na-conta-de-luz-e-como-acompanhar-o-consumo/" target="_blank" rel="noreferrer">Entenda as cobranças no MME</a>.
        {' '}<a className="font-extrabold text-marca underline" href="https://servicodados.ibge.gov.br/api/docs/malhas?versao=4" target="_blank" rel="noreferrer">Base cartográfica do IBGE</a>.
      </footer>
    </section>
  )
}

// Bandeirinhas desenhadas (emoji de bandeira não aparece no Windows)
function Bandeira({ pais }) {
  if (pais === 'BR')
    return (
      <svg viewBox="0 0 20 14" className="h-3.5 w-5 rounded-[2px]" aria-hidden="true">
        <rect width="20" height="14" fill="#009C3B" />
        <path d="M10 1.6 18.4 7 10 12.4 1.6 7Z" fill="#FFDF00" />
        <circle cx="10" cy="7" r="3.1" fill="#002776" />
      </svg>
    )
  return (
    <svg viewBox="0 0 20 14" className="h-3.5 w-5 rounded-[2px] ring-1 ring-borda" aria-hidden="true">
      <rect width="20" height="14" fill="#fff" />
      <rect width="20" height="4.67" fill="#D52B1E" />
      <rect y="9.33" width="20" height="4.67" fill="#0038A8" />
      <circle cx="10" cy="7" r="1.5" fill="none" stroke="#0038A8" strokeWidth=".6" />
    </svg>
  )
}
