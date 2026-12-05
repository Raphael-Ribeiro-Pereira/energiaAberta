import { ChevronRight, Lightbulb, ReceiptText, TrendingDown, TrendingUp } from 'lucide-react'
import { useApp } from '../estado.jsx'
import { usePainelRemoto } from '../lib/usePainelRemoto'
import { dicaDoAparelho, dicasDoMes, relatorioDemo } from '../lib/relatorio'
import { brl, kwh, pct } from '../lib/formato'
import Tela from '../components/Tela.jsx'
import Icone from '../components/Icone.jsx'
import { iconeDoAparelho } from '../components/IconeAparelho.jsx'
import { Comparativo, DicaDaSemana, MapaCalor } from './Inicio.jsx'

// Aba Relatório: como a casa gasta (gráficos) e a entrada para o relatório do mês fechado
export default function Relatorio() {
  const { ir, modo } = useApp()
  return (
    <Tela ampla titulo="Seu consumo" subtitulo="Casa de exemplo · valores fictícios">
      <button onClick={() => ir('relatorio-mes')} className="cartao mb-4 flex w-full items-center gap-3 text-left">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-ciano/20"><ReceiptText size={26} aria-hidden="true" /></span>
        <span className="flex-1">
          <span className="block text-lg leading-tight font-extrabold">Relatório do mês</span>
          <span className="font-semibold text-suave">Total, quem mais pesou e como economizar</span>
        </span>
        <ChevronRight className="text-suave" aria-hidden="true" />
      </button>
      <div className="grid gap-4 lg:grid-cols-2 [&>*]:h-full">
        {modo === 'completo' && <><Comparativo /><MapaCalor /></>}
        <DicaDaSemana />
      </div>
    </Tela>
  )
}

// Relatório do mês: total, quem mais pesou, cômodos e dicas.
// Com o controle remoto ligado, mostra o mês que o celular fechou; sem ele, a casa de exemplo.
export function RelatorioMes() {
  const { dados: d, chavePainel, modo } = useApp()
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
    r = {
      kwh: d.kwhPrevisto,
      custo: d.conta.total,
      variacao: d.variacao,
      referencia: { custo: d.contaAnterior.total, rotulo: d.mesAnteriorNome },
      ranking: d.porAparelho.map((a) => ({ ...a, kwh: a.kwhMes, custo: a.reais, Desenho: (p) => <Icone nome={a.icone} {...p} /> })),
      porComodo: [...d.porComodo].sort((a, b) => b.reais - a.reais).map((c) => ({ nome: c.nome, custo: c.reais })),
    }
    titulo = `Relatório de ${d.mesNome}`
  }

  const subiu = r.variacao > 0
  // casa ao vivo: dicas do mês (com alerta de geladeira e dica extra); exemplo: as 3 que mais pesaram
  const dicas = aoVivo ? dicasDoMes(r) : r.ranking.slice(0, 3).map((a) => ({ titulo: `${a.nome}: usar 20% menos economiza ${brl(a.custo * 0.2)} por mês`, texto: a.dica }))
  const maior = r.ranking[0]?.custo || 1
  const maiorComodo = r.porComodo[0]?.custo || 1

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
          {expandida && <section className="cartao">
            <h2 className="text-xl font-black">Por cômodo</h2>
            <ul className="mt-3 space-y-2.5">
              {r.porComodo.map((c) => (
                <li key={c.nome}>
                  <div className="flex justify-between gap-2 font-bold"><span>{c.nome}</span><span className="tabular-nums">{brl(c.custo)}</span></div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-fundo-2">
                    <div className="barra-crescer h-full rounded-full bg-ciano" style={{ width: pct(c.custo / maiorComodo) }} />
                  </div>
                </li>
              ))}
            </ul>
          </section>}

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
