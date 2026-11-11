import { useEffect, useState } from 'react'
import { ChevronDown, MapPin, Pause, Play } from 'lucide-react'
import { useApp } from '../estado.jsx'
import { calcularConta } from '../lib/conta'
import { brl } from '../lib/formato'
import fatura from '../data/fatura.json'
import malha from '../data/mapa-brasil.json'
import rota from '../data/rota.json'
import Icone from './Icone.jsx'

const LARGURA = 500
const ALTURA = 448
const ULTIMA_ETAPA = 3
const COBRANCAS = 4
const TAXAS = { id: 'cobrancas', nome: 'Tributos e adicionais', icone: 'Coins' }

// Mesma projeção usada nos contornos simplificados da API de Malhas do IBGE.
function pontoNoMapa({ coordenadas: [longitude, latitude], deslocamento: [dx, dy] }) {
  const x = (longitude + 74) * 10 + 30
  const y = (5.5 - latitude) * 10 + 24
  return { x, y, pinoX: x + dx, pinoY: y + dy }
}

export default function MapaEnergia() {
  const { dados } = useApp()
  const [fonteId, setFonteId] = useState('itaipu')
  const [etapa, setEtapa] = useState(0)
  const [seguindo, setSeguindo] = useState(false)
  const fonte = rota.fontes.find((item) => item.id === fonteId)
  const etapas = [{ ...fonte, id: 'geracao', nome: 'Geração' }, ...rota.caminho, TAXAS]
  const pontos = etapas.slice(0, COBRANCAS).map(({ mapa }) => pontoNoMapa(mapa))
  const casa = pontos[ULTIMA_ETAPA]
  const marcadores = [...pontos, { x: casa.x, y: casa.y, pinoX: 424, pinoY: 358 }]
  const { energia, total } = calcularConta(dados)
  const parcelas = Object.fromEntries(rota.dinheiro.map(({ id, pct }) => [id, (energia * pct) / 100]))
  const federal = parcelas.impostos * rota.dinheiro.find(({ id }) => id === 'impostos').fracaoFederal
  const detalhes = [
    [{ nome: 'Produção da energia', valor: parcelas.geracao }],
    [{ nome: 'Transporte em alta tensão', valor: parcelas.transmissao }],
    [{ nome: 'Entrega pela rede local', valor: parcelas.distribuicao }],
    [
      { nome: 'Energia consumida', valor: energia },
      { nome: 'Bandeira tarifária', valor: fatura.bandeira.valor },
      { nome: 'Iluminação pública', valor: fatura.iluminacaoPublica },
    ],
    [
      { nome: 'Federal · PIS/Pasep e Cofins', valor: federal },
      { nome: 'Estadual · ICMS', valor: parcelas.impostos - federal },
      { nome: 'Municipal · Iluminação pública', valor: fatura.iluminacaoPublica },
      { nome: 'Encargos do setor elétrico', valor: parcelas.encargos },
      { nome: 'Bandeira tarifária', valor: fatura.bandeira.valor },
    ],
  ]
  const atual = etapas[etapa]

  useEffect(() => {
    if (!seguindo) return
    const tempo = setTimeout(() => {
      setEtapa(etapa + 1)
      if (etapa + 1 === ULTIMA_ETAPA) setSeguindo(false)
    }, 1400)
    return () => clearTimeout(tempo)
  }, [etapa, seguindo])

  function selecionar(index) {
    setSeguindo(false)
    setEtapa(index)
  }

  function seguir() {
    if (seguindo) {
      setSeguindo(false)
      return
    }
    if (etapa >= ULTIMA_ETAPA) setEtapa(0)
    setSeguindo(true)
  }

  return (
    <section className="cartao overflow-hidden !p-0" aria-label="Painel do caminho da energia">
      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-borda px-4 py-4 sm:px-5">
        <div>
          <p className="text-xs font-black tracking-[.14em] text-marca uppercase">Mapa interativo</p>
          <h2 className="mt-0.5 text-2xl leading-tight font-black">Da geração à sua tomada</h2>
        </div>
        <label className="block w-full min-w-0 sm:w-auto">
          <span className="mb-1 block text-xs font-extrabold text-suave">Fonte da mistura simulada</span>
          <span className="relative block">
            <select
              value={fonteId}
              onChange={(event) => {
                setFonteId(event.target.value)
                selecionar(0)
              }}
              className="min-h-11 w-full appearance-none rounded-xl border border-borda bg-fundo-2 py-2 pr-10 pl-3 text-sm font-extrabold focus-visible:outline-2 focus-visible:outline-marca sm:min-w-60"
            >
              {rota.fontes.map(({ id, nome, participacao }) => (
                <option key={id} value={id}>{nome} · {participacao}%</option>
              ))}
            </select>
            <ChevronDown aria-hidden="true" size={18} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-suave" />
          </span>
        </label>
      </header>

      <div className="grid md:grid-cols-[1.3fr_1fr]">
        <div className="flex min-w-0 flex-col bg-[#102833]">
          <div className="mapa-energia grid place-items-center">
            <div className="relative isolate w-full max-w-[520px]">
              <svg viewBox={`0 0 ${LARGURA} ${ALTURA}`} className="block w-full" aria-hidden="true">
                <g strokeLinejoin="round">
                  {Object.entries(malha).map(([uf, caminho]) => (
                    <path key={uf} d={caminho} fillRule="evenodd" className={uf === fonte.mapa.uf || uf === '35' ? 'mapa-uf mapa-uf-destaque' : 'mapa-uf'} />
                  ))}
                </g>
                <g className="mapa-legenda" textAnchor="middle">
                  <text x="156" y="113">BRASIL</text>
                  <text x="416" y="193">OCEANO</text>
                  <text x="416" y="208">ATLÂNTICO</text>
                </g>
                {pontos.slice(1).map(({ x, y }, index) => {
                  const origem = pontos[index]
                  const trajeto = `M ${origem.x} ${origem.y} Q ${(origem.x + x) / 2 - 15} ${(origem.y + y) / 2 - 14} ${x} ${y}`
                  return (
                    <g key={etapas[index + 1].id} fill="none" strokeLinecap="round">
                      <path d={trajeto} stroke="#091f29" strokeWidth="7" />
                      <path d={trajeto} stroke="#fbc729" strokeWidth="3" opacity={index < etapa ? 1 : 0.5} />
                      {seguindo && etapa === index && <path className="mapa-fluxo" d={trajeto} pathLength="100" stroke="#fff6b3" strokeWidth="4" />}
                    </g>
                  )
                })}
                {marcadores.map(({ x, y, pinoX, pinoY }, index) => (
                  <g key={etapas[index].id} stroke={index === COBRANCAS ? '#ffad78' : '#e0f4f6'}>
                    <path d={`M${x} ${y} L${pinoX} ${pinoY}`} strokeWidth="1.3" strokeDasharray="3 4" opacity=".75" />
                    {index !== COBRANCAS && <circle cx={x} cy={y} r="4" fill="#fbc729" stroke="#0b2430" strokeWidth="1.5" />}
                  </g>
                ))}
              </svg>
              <p className="pointer-events-none absolute top-3 left-3 flex items-center gap-1.5 rounded-full border border-white/20 bg-[#102e3a] px-2.5 py-1.5 text-xs font-black text-white sm:top-4 sm:left-4">
                <span className="size-2 rounded-full bg-[#fbc729]" /> Trajeto ilustrativo
              </p>
              <div role="group" aria-label="Pontos interativos do mapa">
                {marcadores.map(({ pinoX, pinoY }, index) => (
                  <button
                    key={etapas[index].id}
                    type="button"
                    className="mapa-pino"
                    data-cobranca={index === COBRANCAS || undefined}
                    style={{ left: `${(pinoX / LARGURA) * 100}%`, top: `${(pinoY / ALTURA) * 100}%` }}
                    aria-label={etapas[index].nome}
                    aria-pressed={etapa === index}
                    onClick={() => selecionar(index)}
                  >
                    <Icone nome={etapas[index].icone} size={19} />
                    {index === COBRANCAS && <span aria-hidden="true" className="mapa-pino-rotulo">Tributos</span>}
                  </button>
                ))}
              </div>
              <p className="absolute bottom-2 left-3 text-[10px] font-bold text-[#c9e0e8] sm:bottom-3 sm:left-4">Malha estadual · IBGE</p>
            </div>
          </div>
          <div className="mt-auto border-t border-white/15 px-3 py-3 text-sm font-extrabold text-white sm:px-4">
            {etapa === COBRANCAS ? (
              <dl className="grid grid-cols-3 divide-x divide-white/20 text-center">
                {['Federal', 'Estadual', 'Municipal'].map((esfera, index) => (
                  <div key={esfera} className="px-1">
                    <dt className="text-xs text-[#c9e0e8]">{esfera}</dt>
                    <dd className="font-black tabular-nums text-[#ffbf94]">{brl(detalhes[COBRANCAS][index].valor)}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="flex items-center justify-between gap-2">
                <span>{etapa === ULTIMA_ETAPA ? 'Total da fatura' : atual.nome} <small className="font-bold text-[#c9e0e8]">· exemplo</small></span>
                <b className="shrink-0 tabular-nums text-[#fbc729]">{brl(etapa === ULTIMA_ETAPA ? total : detalhes[etapa][0].valor)}</b>
              </p>
            )}
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-4 border-t border-borda p-4 sm:p-5 md:border-t-0 md:border-l">
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={seguir} className="botao min-h-11 bg-amarelo px-4 py-2 text-sm text-[#1e2226]">
              {seguindo ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
              {seguindo ? 'Pausar trajeto' : 'Seguir a energia'}
            </button>
            <span className="text-xs font-extrabold text-suave">Toque nos pontos para explorar</span>
          </div>

          <nav aria-label="Etapas do trajeto" className="flex flex-wrap gap-1.5">
            {etapas.map(({ id, nome }, index) => (
              <button
                key={id}
                type="button"
                aria-pressed={etapa === index}
                onClick={() => selecionar(index)}
                className={`min-h-11 rounded-xl border px-2.5 text-xs font-black focus-visible:outline-2 focus-visible:outline-marca ${etapa === index ? 'border-marca bg-marca-clara text-texto' : 'border-borda text-suave'}`}
              >
                {index === COBRANCAS ? 'Tributos' : `${index + 1}. ${nome}`}
              </button>
            ))}
          </nav>

          <div aria-live={seguindo ? 'off' : 'polite'} className="min-w-0 border-t border-borda pt-4">
            <p className="text-xs font-black tracking-[.1em] text-marca uppercase">
              {etapa === COBRANCAS ? 'Composição da fatura' : `Etapa ${etapa + 1} de 4 · ${atual.nome}`}
            </p>
            <h3 className="mt-1 text-xl leading-tight font-black">{etapa === 0 ? fonte.nome : atual.nome}</h3>
            {atual.mapa && (
              <p className="mt-1 flex items-center gap-1.5 text-sm font-extrabold text-suave">
                <MapPin size={15} aria-hidden="true" className="shrink-0" /> {atual.mapa.local}
              </p>
            )}
            <p className="mt-2 text-sm font-semibold text-suave">
              {atual.texto ?? 'Os tributos e adicionais aparecem na fatura. A linha pontilhada liga este resumo à casa de exemplo.'}
            </p>
            <dl className="mt-3 divide-y divide-borda rounded-xl bg-fundo-2 px-3">
              {detalhes[etapa].map(({ nome, valor }) => (
                <div key={nome} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <dt className="font-bold">{nome}</dt>
                  <dd className="shrink-0 font-black tabular-nums">{brl(valor)}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 text-xs font-bold text-suave">
              {etapa === COBRANCAS ? 'PIS/Pasep, Cofins, ICMS e encargos já compõem o valor de energia deste exemplo.' : 'Parcela da fatura simulada.'}
            </p>
          </div>
          <div className="mt-auto flex items-center justify-between gap-2 border-t border-borda pt-3">
            <span className="text-sm font-extrabold">Fatura de {dados.mesAnteriorNome} · exemplo</span>
            <b className="shrink-0 text-lg tabular-nums">{brl(total)}</b>
          </div>
        </div>
      </div>
      <footer className="border-t border-borda bg-fundo-2 px-4 py-3 text-xs font-semibold text-suave sm:px-5">
        As fontes se misturam no Sistema Interligado Nacional. A rota, as proporções e os valores são ilustrativos.
        {' '}<a className="font-extrabold text-marca underline" href="https://www.gov.br/mme/pt-br/assuntos/secretarias/secretaria-nacional-energia-eletrica/mais-noticias/entenda-cada-item-cobrado-na-conta-de-luz-e-como-acompanhar-o-consumo/" target="_blank" rel="noreferrer">Entenda as cobranças no MME</a>.
        {' '}<a className="font-extrabold text-marca underline" href="https://servicodados.ibge.gov.br/api/docs/malhas?versao=4" target="_blank" rel="noreferrer">Base cartográfica do IBGE</a>.
      </footer>
    </section>
  )
}
