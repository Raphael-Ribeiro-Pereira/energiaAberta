import { Bar, BarChart, Cell, Line, LineChart, Tooltip, XAxis, YAxis } from 'recharts'
import { ChevronRight, Sun, Lightbulb, ReceiptText, TrendingDown, TrendingUp } from 'lucide-react'
import { useApp } from '../estado.jsx'
import { usePainelRemoto } from '../lib/usePainelRemoto'
import { dicaDoAparelho, dicasDoMes, relatorioDemo } from '../lib/relatorio'
import { brl, kwh, pct } from '../lib/formato'
import Tela from '../components/Tela.jsx'
import Icone from '../components/Icone.jsx'
import { iconeDoAparelho } from '../components/IconeAparelho.jsx'
import { dicaGrafico, eixo } from '../lib/graficos'
import { Comparativo, Grafico, Legenda, MapaCalor } from './Inicio.jsx'

// Aba Relatório: o ano inteiro (conta e tarifa), este mês e o passado.
// Expandida: também a grade de horários e, do Nível 2 em diante, o gasto por cômodo e por tomada.
export default function Relatorio() {
  const { ir, modo, nivel, sensor, dados: d } = useApp()
  const expandida = modo === 'completo'
  return (
    <Tela ampla titulo="Relatório" subtitulo="O ano todo, este mês e o passado · valores fictícios">
      <button onClick={() => ir('relatorio-mes')} className="cartao mb-4 flex w-full items-center gap-3 text-left">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-ciano/20"><ReceiptText size={26} aria-hidden="true" /></span>
        <span className="flex-1">
          <span className="block text-lg leading-tight font-extrabold">Relatório do mês</span>
          <span className="font-semibold text-suave">Como foi {d.mesAnteriorNome}: total, quem mais pesou e dicas</span>
        </span>
        <ChevronRight className="text-suave" aria-hidden="true" />
      </button>
      <div className="grid gap-4 lg:grid-cols-2 [&>*]:h-full">
        {sensor && nivel === 'solar' && <Solar />}
        {d.ano ? <><ContaDoAno /><TarifaDoAno /></> : <p className="cartao">Os gráficos do ano aparecem com a casa de exemplo.</p>}
        {expandida && <><MapaCalor /><Comparativo /></>}
        {expandida && (!sensor || nivel === 'simples'
          ? <p className="cartao lg:col-span-2"><b>Gasto por cômodo e por tomada</b> aparece a partir do Nível 2: o Nível 1 só mede a entrada da casa e o Nível 0 só tem a conta.</p>
          : <>
            <Barras titulo="Por cômodo" cor="bg-ciano" itens={[...d.porComodo].sort((a, b) => b.reais - a.reais).map((c) => ({ nome: c.nome, custo: c.reais }))} />
            <Barras titulo="Por tomada" texto="Cada aparelho ligado na sua tomada, neste mês" cor="bg-marca" itens={d.porAparelho.map((a) => ({ nome: a.nome, extra: d.porComodo.find((c) => c.id === a.comodo)?.nome ?? 'Casa toda', custo: a.reais }))} />
          </>)}
      </div>
    </Tela>
  )
}

// Nível 4: placas solares. Valores simulados: sistema de R$ 13.200 que gera 220 kWh por mês, instalado há 20 meses.
const SOLAR = { custo: 13200, kwhMes: 220, meses: 20 }
function Solar() {
  const { dados: d } = useApp()
  const porMes = SOLAR.kwhMes * d.tarifa
  const pago = porMes * SOLAR.meses
  const faltam = Math.max(0, Math.ceil((SOLAR.custo - pago) / porMes))
  return (
    <section className="cartao lg:col-span-2">
      <h2 className="flex items-center gap-2 text-xl font-black"><Sun size={24} aria-hidden="true" className="text-amarelo" /> Sua energia solar</h2>
      <p className="mt-1 text-lg font-semibold">As placas já se pagaram <b>{pct(pago / SOLAR.custo)}</b>. Faltam <b>{Math.floor(faltam / 12)} anos e {faltam % 12} meses</b> para ficarem de graça.</p>
      <div className="mt-3 h-5 overflow-hidden rounded-full bg-fundo-2">
        <div className="barra-crescer h-full rounded-full bg-amarelo" style={{ width: pct(pago / SOLAR.custo) }} />
      </div>
      <p className="mt-1 flex justify-between text-sm font-bold text-suave"><span>{brl(pago)} economizados</span><span>Placas: {brl(SOLAR.custo)}</span></p>
      <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
        {[['Este mês', brl(porMes)], ['No ano', brl(porMes * 12)], ['O sol gerou', kwh(SOLAR.kwhMes) + '/mês']].map(([a, b]) => (
          <div key={a} className="rounded-2xl bg-fundo-2 p-2"><dt className="text-sm font-bold text-suave">{a}</dt><dd className="text-lg font-black tabular-nums">{b}</dd></div>
        ))}
      </dl>
    </section>
  )
}

function ContaDoAno() {
  const { dados: d } = useApp()
  const [primeiro, ultimo] = [d.ano[0], d.ano.at(-1)]
  return (
    <Grafico
      titulo="Quanto a conta subiu"
      texto={`${primeiro.mes}: ${brl(primeiro.conta)} → ${ultimo.mes}: ${brl(ultimo.conta)} (previsão)`}
      tabela={{ colunas: ['Mês', 'Conta'], linhas: d.ano.map((m) => [m.mes, brl(m.conta)]) }}
      rodape={<Legenda itens={[{ nome: 'Contas pagas', cor: 'var(--ciano)' }, { nome: 'Este mês (previsão)', cor: 'var(--amarelo)' }]} />}
    >
      <BarChart data={d.ano} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <XAxis dataKey="mes" tickFormatter={(m) => m.slice(0, 3)} {...eixo} />
        <YAxis width={44} tickFormatter={(v) => 'R$' + v} {...eixo} />
        <Tooltip {...dicaGrafico} formatter={(v) => brl(v)} />
        <Bar dataKey="conta" name="Conta" radius={[6, 6, 0, 0]}>
          {d.ano.map((m) => <Cell key={m.mes} fill={m.previsao ? 'var(--amarelo)' : 'var(--ciano)'} />)}
        </Bar>
      </BarChart>
    </Grafico>
  )
}

function TarifaDoAno() {
  const { dados: d } = useApp()
  const [primeiro, ultimo] = [d.ano[0], d.ano.at(-1)]
  return (
    <Grafico
      titulo="Quanto o kWh subiu"
      texto={`Preço de 1 kWh: ${brl(primeiro.tarifa)} → ${brl(ultimo.tarifa)} (${pct(ultimo.tarifa / primeiro.tarifa - 1)} a mais). Os picos são as bandeiras amarela e vermelha.`}
      tabela={{ colunas: ['Mês', 'Preço do kWh', 'Bandeira'], linhas: d.ano.map((m) => [m.mes, brl(m.tarifa), m.bandeira]) }}
    >
      <LineChart data={d.ano} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <XAxis dataKey="mes" tickFormatter={(m) => m.slice(0, 3)} {...eixo} />
        <YAxis width={44} domain={['dataMin - 0.05', 'dataMax + 0.05']} tickFormatter={(v) => v.toFixed(2)} {...eixo} />
        <Tooltip {...dicaGrafico} formatter={(v) => brl(v) + ' por kWh'} />
        <Line dataKey="tarifa" name="Preço do kWh" type="stepAfter" stroke="var(--amarelo)" strokeWidth={4} dot={false} />
      </LineChart>
    </Grafico>
  )
}

function Barras({ titulo, texto, itens, cor }) {
  const maior = Math.max(...itens.map((i) => i.custo), 1)
  return (
    <section className="cartao">
      <h2 className="text-xl font-black">{titulo}</h2>
      {texto && <p className="font-semibold text-suave">{texto}</p>}
      <ul className="mt-3 space-y-2.5">
        {itens.map((c) => (
          <li key={c.nome + (c.extra ?? '')}>
            <div className="flex justify-between gap-2 font-bold"><span>{c.nome}{c.extra && <span className="font-semibold text-suave"> · {c.extra}</span>}</span><span className="tabular-nums">{brl(c.custo)}</span></div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-fundo-2">
              <div className={`barra-crescer h-full rounded-full ${cor}`} style={{ width: pct(c.custo / maior) }} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

// Relatório do mês: total, quem mais pesou, cômodos e dicas.
// Com o controle remoto ligado, mostra o mês que o celular fechou; sem ele, a casa de exemplo.
export function RelatorioMes() {
  const { dados: d, chavePainel, modo, nivel, sensor } = useApp()
  const expandida = modo === 'completo'
  const { estado } = usePainelRemoto(chavePainel)

  let r, titulo, aoVivo = Boolean(chavePainel)
  if (aoVivo) {
    if (!estado) return <Tela ampla voltar="relatorio" titulo="Relatório do mês"><p role="status">Buscando os dados da casa…</p></Tela>
    const f = estado.fechamento
    r = f ? relatorioDemo(f.aparelhos, f.anterior) : relatorioDemo(estado.aparelhos)
    r.ranking = r.ranking.map((a) => ({ ...a, Desenho: iconeDoAparelho(a.nome), dica: dicaDoAparelho(a.nome) }))
    titulo = f ? `Mês ${f.numero} fechado` : 'Mês em andamento'
    if (!r.kwh) return <Tela ampla voltar="relatorio" titulo={titulo}><p className="cartao">Ligue aparelhos no celular e avance o tempo para ver o relatório.</p></Tela>
  } else {
    // o mês que já fechou (o passado), comparado com o anterior a ele
    const antes = d.ano?.at(-3)
    r = {
      kwh: d.kwhMesAnterior,
      custo: d.contaAnterior.total,
      variacao: antes ? d.contaAnterior.total / antes.conta - 1 : d.variacao,
      referencia: antes ? { custo: antes.conta, rotulo: antes.mes } : { custo: d.contaAnterior.total, rotulo: d.mesAnteriorNome },
      ranking: d.porAparelho.map((a) => ({ ...a, comodo: d.porComodo.find((c) => c.id === a.comodo)?.nome ?? 'Casa toda', kwh: a.kwhAnterior ?? a.kwhMes, custo: a.reaisAnterior ?? a.reais, Desenho: (p) => <Icone nome={a.icone} {...p} /> })).sort((a, b) => b.custo - a.custo),
      porComodo: d.porComodo.map((c) => ({ nome: c.nome, custo: c.reaisAnterior ?? c.reais })).sort((a, b) => b.custo - a.custo),
    }
    titulo = `Relatório de ${d.mesAnteriorNome}`
  }

  const subiu = r.variacao > 0
  // casa ao vivo: dicas do mês (com alerta de geladeira e dica extra); exemplo: as 3 que mais pesaram
  const dicas = aoVivo ? dicasDoMes(r) : r.ranking.slice(0, 3).map((a) => ({ titulo: `${a.nome}: usar 20% menos economiza ${brl(a.custo * 0.2)} por mês`, texto: a.dica }))
  const maior = r.ranking[0]?.custo || 1
  
  return (
    <Tela ampla voltar="relatorio" titulo={titulo} subtitulo={aoVivo ? 'Casa de demonstração · conta dos aparelhos controlados pelo celular' : 'Casa de exemplo · valores fictícios'}>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-4">
          <section className="rounded-3xl p-5 text-white shadow-xl" style={{ background: 'linear-gradient(140deg, var(--heroi-1), var(--heroi-2))' }}>
            <p className="text-lg font-bold text-white/85">Total do mês</p>
            <p className="mt-1 text-6xl font-black tracking-tight">{brl(r.custo)}</p>
            <p className="mt-1 font-bold text-white/85">{kwh(r.kwh, 1)} consumidos</p>
            <p className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-extrabold ${subiu ? 'bg-[#a54109]' : 'bg-white/20'}`}>
              {subiu ? <TrendingUp size={20} aria-hidden="true" /> : <TrendingDown size={20} aria-hidden="true" />}
              {pct(Math.abs(r.variacao))} {subiu ? 'acima' : 'abaixo'} de {r.referencia.rotulo} ({brl(r.referencia.custo)})
            </p>
          </section>

          <section className="cartao flex-1">
            <h2 className="text-xl font-black">Quem mais pesou</h2>
            <ul className="mt-3 space-y-3">
              {r.ranking.slice(0, expandida ? 8 : 3).map((a) => (
                <li key={a.id}>
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-fundo-2"><a.Desenho size={20} aria-hidden="true" /></span>
                    <span className="min-w-0 flex-1 leading-tight">
                      <span className="block font-bold">{a.nome}</span>
                      {a.comodo && <span className="text-sm text-suave">{a.comodo}</span>}
                    </span>
                    <span className="text-right leading-tight">
                      <b className="block tabular-nums">{brl(a.custo)}</b>
                      <span className="text-sm text-suave">{pct(a.custo / r.custo)}</span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-fundo-2">
                    <div className="barra-crescer h-full rounded-full bg-marca" style={{ width: pct(a.custo / maior) }} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="flex flex-col gap-4">
          {expandida && sensor && nivel !== 'simples' && <Barras titulo="Por cômodo" cor="bg-ciano" itens={r.porComodo} />}

          <section className="cartao flex-1">
            <h2 className="flex items-center gap-2 text-xl font-black"><Lightbulb size={22} aria-hidden="true" className="text-amarelo" /> Como economizar no próximo mês</h2>
            <ul className="mt-3 space-y-3">
              {dicas.map((x) => (
                <li key={x.titulo} className={`rounded-2xl p-3 ${x.alerta ? 'border-2 border-laranja bg-laranja/10' : x.extra ? 'border border-dashed border-amarelo bg-amarelo/10' : 'bg-fundo-2'}`}>
                  <p className="font-bold">{x.titulo}</p>
                  {x.texto && <p className="mt-1 text-sm text-suave">{x.texto}</p>}
                </li>
              ))}
            </ul>
          </section>

        </div>
      </div>

    </Tela>
  )
}
