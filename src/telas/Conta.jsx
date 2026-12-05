import { useEffect, useRef, useState } from 'react'
import { ChevronRight, CircleHelp, MapPinned, Radar, Scale } from 'lucide-react'
import { useApp } from '../estado.jsx'
import { destinosDaConta, energiaNaEmpresa, parteNaPonta, perfilDeHorario } from '../lib/conta'
import { ler, salvar } from '../lib/armazenamento'
import { brl, kwh, pct } from '../lib/formato'
import fatura from '../data/fatura.json'
import Tela from '../components/Tela.jsx'
import Folha from '../components/Folha.jsx'
import Faisca from '../components/Faisca.jsx'
import Icone from '../components/Icone.jsx'
import Segmentos from '../components/Segmentos.jsx'
import ofertas from '../data/ofertas.json'

// A conta de luz como ela é: o valor que a pessoa paga, dividido entre os lugares para onde o dinheiro vai.
// Cada linha tem um "?" que explica em palavras simples.
export default function Conta() {
  const { dados: d, ir, modo } = useApp()
  const [termo, setTermo] = useState(null)

  const { total } = d.contaAnterior
  const consumo = d.casa ? d.kwhMesAnterior : Math.round(d.kwhMesAnterior)
  const destinos = destinosDaConta(d)
  // sem medição por hora (modo casa) não dá para simular a Tarifa Branca
  const [empresaId, setEmpresaId] = useState(() => ler('empresa', null))
  const contratar = (id) => { setEmpresaId(id); salvar('empresa', id) }
  const empresa = ofertas.empresas.find((e) => e.id === empresaId)
  const fatias = [...destinos].sort((a, b) => b.valor - a.valor)
  const [visao, setVisao] = useState('fatias')

  return (
    <Tela ampla titulo="Sua conta" subtitulo={d.casa ? 'Com os valores que você digitou.' : 'Conta fictícia.'}>
      <div className="space-y-4">
        {/* a conta "sai da impressora": primeiro para onde vai o dinheiro, o total vem pequeno no fim */}
        <article className="animate-imprimir overflow-hidden rounded-3xl border border-borda bg-cartao shadow-lg">
          <header className="flex flex-wrap items-baseline justify-between gap-x-3 border-b border-dashed border-borda px-5 py-3 text-sm font-bold text-suave">
            <span>{d.casa ? 'Dados da sua casa' : `${fatura.distribuidora} · ${fatura.classe}`}</span>
            {!d.casa && <span>Instalação {fatura.instalacao}</span>}
          </header>
          <div className="px-5 pt-4 pb-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-black">Para onde vai o seu dinheiro</h2>
              {modo === 'completo' && <Segmentos rotulo="Jeito de ver a conta" valor={visao} aoMudar={setVisao} opcoes={[{ id: 'fatias', nome: 'Fatias' }, { id: 'somando', nome: 'Somando' }, { id: 'lista', nome: 'Lista' }]} />}
            </div>
            {d.casa && <p className="text-sm font-semibold text-suave">Valores da fatura digitada.</p>}
            <div key={modo === 'completo' ? visao : 'fatias'} className="mt-4">
              {modo === 'completo' && visao === 'somando' && <Somando fatias={fatias} total={total} aoAjuda={setTermo} />}
              {(modo !== 'completo' || visao === 'fatias') && <Fatias fatias={fatias} total={total} aoAjuda={setTermo} />}
              {modo === 'completo' && visao === 'lista' && <Lista fatias={fatias} total={total} aoAjuda={setTermo} />}
            </div>
          </div>
          <footer className="flex items-baseline justify-between gap-4 border-t border-dashed border-borda bg-fundo-2/60 px-5 py-4">
            <span className="text-xl font-black">Total</span>
            <span className="text-4xl font-black tabular-nums">{brl(total)}</span>
          </footer>
        </article>

        <div className="grid items-start gap-4 lg:grid-cols-2">
          <div className="space-y-4">
          <SuaEmpresa empresa={empresa} consumo={consumo} aoSair={() => contratar(null)} />

          <button onClick={() => ir('caminho')} className="mapa flex w-full items-center gap-3 rounded-3xl p-4 text-left text-white shadow-lg">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[var(--mapa-energia)] text-[#1E2226]">
              <MapPinned size={26} aria-hidden="true" />
            </span>
            <span className="flex-1">
              <span className="block text-lg leading-tight font-extrabold">Veja de onde vem a sua energia</span>
              <span className="font-semibold text-[var(--mapa-texto)]">No mapa, quanto da sua conta fica em cada lugar</span>
            </span>
            <ChevronRight aria-hidden="true" />
          </button>

          </div>
          <OutrasEmpresas consumo={consumo} total={total} contratada={empresaId} aoContratar={contratar} />
        </div>
      </div>
      <p className="mt-3 text-sm font-semibold text-suave">{d.casa ? 'Estimativa, não é a fatura oficial.' : 'Conta fictícia: a divisão do dinheiro e os preços são exemplos, não tarifas reais.'}</p>

      <Folha aberta={!!termo} aoFechar={() => setTermo(null)} titulo={termo?.titulo ?? ''}>
        {termo && (
          <div className="flex items-start gap-3">
            <Faisca tamanho={52} />
            <p className="text-lg font-semibold">{termo.texto}</p>
          </div>
        )}
      </Folha>
    </Tela>
  )
}

function Ajuda({ id, aoAjuda }) {
  const explicacao = fatura.termos[id]
  if (!explicacao?.titulo || !explicacao.texto) return null
  return (
    <button onClick={() => aoAjuda(explicacao)} aria-label={`O que é: ${explicacao.titulo}?`} className="grid size-10 shrink-0 place-items-center rounded-full text-marca hover:bg-fundo-2">
      <CircleHelp size={22} aria-hidden="true" />
    </button>
  )
}

// Texto sobre a cor da fatia: escuro nas cores claras (amarelo, laranja claro), branco nas outras
const tinta = (cor) => (['var(--g4)', 'var(--g5)'].includes(cor) ? '#1E2226' : '#FFFFFF')

// 1) Somando: cada fatia começa onde a anterior terminou, até completar a conta
function Somando({ fatias, total, aoAjuda }) {
  const lista = useRef(null)
  const [largura, setLargura] = useState(0) // largura da lista em pixels
  const estreito = largura < 520 // celular: nome e valor vão numa linha acima da barra
  const trilho = estreito ? largura : largura - 136 // a barra divide a linha com a soma e o "?"
  useEffect(() => {
    const medir = () => setLargura(lista.current?.clientWidth ?? 0)
    const observador = new ResizeObserver(medir)
    observador.observe(lista.current)
    return () => observador.disconnect()
  }, [])
  let antes = 0
  return (
    <ol ref={lista} className="space-y-2.5">
      {fatias.map((x, i) => {
        const inicio = antes / total
        const parte = x.valor / total
        antes += x.valor
        const texto = (x.nome.length + 11) * 7.6 + 24 // largura aproximada de "nome R$ 00,00" em px
        const dentro = !estreito && parte * trilho >= texto
        const aDireita = (1 - inicio - parte) * trilho >= texto // senão o rótulo vai à esquerda da fatia
        const rotulo = (
          <>
            <span className="truncate font-bold">{x.nome}</span>
            <b className="shrink-0 tabular-nums">{brl(x.valor)}</b>
          </>
        )
        return (
          <li key={x.id} className={estreito ? 'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2' : 'flex items-center gap-2'}>
            {estreito && (
              <span className="col-span-2 flex items-center gap-2 text-sm">
                <span className="min-w-0 flex-1 truncate font-bold">{x.nome}</span>
                <b className="tabular-nums">{brl(x.valor)}</b>
                <Ajuda id={x.id} aoAjuda={aoAjuda} />
              </span>
            )}
            <div data-trilho className="relative h-11 min-w-0 flex-1 overflow-hidden rounded-xl bg-fundo-2 text-sm">
              {/* o que já foi somado antes desta fatia */}
              <span className="absolute inset-y-0 left-0 bg-suave/25" style={{ width: pct(inicio) }} />
              <span className="barra-crescer absolute inset-y-0 flex items-center gap-2 overflow-hidden rounded-lg px-3"
                style={{ left: pct(inicio), width: pct(parte), background: x.cor, color: tinta(x.cor), animationDelay: `${0.2 + i * 0.15}s` }}>
                {dentro && rotulo}
              </span>
              {!dentro && !estreito && (
                <span className="absolute inset-y-0 flex items-center gap-2 px-3"
                  style={aDireita ? { left: pct(inicio + parte) } : { right: pct(1 - inicio), maxWidth: pct(inicio) }}>
                  {rotulo}
                </span>
              )}
            </div>
            <span className="w-20 shrink-0 text-right leading-tight">
              <span className="block text-[0.7rem] font-bold text-suave">soma</span>
              <b className="text-sm tabular-nums">{brl(antes)}</b>
            </span>
            {!estreito && <Ajuda id={x.id} aoAjuda={aoAjuda} />}
          </li>
        )
      })}
    </ol>
  )
}

// 2) Fatias: a conta inteira numa barra só, com a legenda embaixo
function Fatias({ fatias, total, aoAjuda }) {
  return (
    <>
      <div className="flex h-16 gap-0.5 overflow-hidden rounded-2xl">
        {fatias.map((x, i) => (
          <span key={x.id} className="barra-crescer grid place-items-center overflow-hidden text-sm font-extrabold"
            style={{ flex: x.valor, background: x.cor, color: tinta(x.cor), animationDelay: `${i * 0.08}s` }} title={`${x.nome}: ${brl(x.valor)}`}>
            {x.valor / total >= 0.08 && pct(x.valor / total)}
          </span>
        ))}
      </div>
      <ul className="mt-4 grid gap-x-6 gap-y-1 sm:grid-cols-2">
        {fatias.map((x) => (
          <li key={x.id} className="flex items-center gap-2">
            <span className="size-3 shrink-0 rounded-full" style={{ background: x.cor }} />
            <span className="min-w-0 flex-1 font-semibold leading-tight">{x.nome}</span>
            <b className="tabular-nums">{brl(x.valor)}</b>
            <Ajuda id={x.id} aoAjuda={aoAjuda} />
          </li>
        ))}
      </ul>
    </>
  )
}

// 3) Lista: uma linha por fatia, com ícone e barra fina
function Lista({ fatias, total, aoAjuda }) {
  const maior = fatias[0]?.valor || 1
  return (
    <ul className="space-y-3.5">
      {fatias.map((x, i) => (
        <li key={x.id}>
          <div className="flex items-center gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl" style={{ background: `color-mix(in srgb, ${x.cor} 20%, transparent)` }}>
              <Icone nome={x.icone} size={18} />
            </span>
            <span className="min-w-0 flex-1 font-bold leading-tight">{x.nome}</span>
            <span className="text-right leading-tight">
              <b className="block text-lg font-extrabold tabular-nums">{brl(x.valor)}</b>
              <span className="text-sm font-semibold text-suave">{pct(x.valor / total)}</span>
            </span>
            <Ajuda id={x.id} aoAjuda={aoAjuda} />
          </div>
          <div className="mt-1.5 ml-12 h-2.5 overflow-hidden rounded-full bg-fundo-2">
            <div className="barra-crescer h-full rounded-full" style={{ width: pct(x.valor / maior), background: x.cor, animationDelay: `${0.3 + i * 0.12}s` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}

// "Dá pra pagar menos?": o mesmo mês (mesmo consumo e mesmas taxas) em cada empresa fictícia.
// "Trabalho de noite" mostra o nicho: quem gasta de madrugada ganha com a empresa de madrugada barata.
const PERFIL_NOITE = { ponta: 0.05, madrugada: 0.5 }
function OutrasEmpresas({ consumo, total, contratada, aoContratar }) {
  const { dados: d, ir, modo } = useApp()
  const [jeito, setJeito] = useState('dia')
  const perfil = jeito === 'noite' ? PERFIL_NOITE : d.casa ? undefined : perfilDeHorario(d) // sem medição por hora, a cobrança por horário usa só o preço normal
  const taxas = d.contaAnterior.taxas.total
  const empresas = ofertas.empresas
    .map((e) => ({ ...e, nomeCurto: e.nome.replace(' (fictícia)', ''), conta: energiaNaEmpresa(consumo, e, perfil) + taxas }))
    .sort((a, b) => a.conta - b.conta)
  const melhor = empresas[0]
  const economia = total - melhor.conta
  return (
    <section className="cartao">
      <div className="flex items-start gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-ciano/20"><Scale size={26} aria-hidden="true" /></span>
        <div className="flex-1">
          <h2 className="text-lg leading-tight font-extrabold">Dá pra pagar menos?</h2>
          <p className="text-sm font-semibold text-suave">Com o seu consumo de {d.mesAnteriorNome} ({kwh(consumo)})</p>
        </div>
      </div>
      <div className="mt-3">
        <Segmentos rotulo="Quando você mais usa energia" valor={jeito} aoMudar={setJeito} opcoes={[{ id: 'dia', nome: 'Rotina comum' }, { id: 'noite', nome: 'Trabalho de noite' }]} />
      </div>
      <p className="mt-3 rounded-2xl bg-ciano/15 p-3 font-semibold">
        {jeito === 'noite' ? 'Você usa muita energia de madrugada.' : 'Pelo seu relatório, seu gasto se espalha pelo dia.'}{' '}
        {economia > 0
          ? <>Por isso, a <b>{melhor.nomeCurto}</b> é a mais vantajosa ({melhor.vantagens[0].toLowerCase()}): <b>{brl(economia)} a menos por mês</b>.</>
          : <>Nenhuma empresa sairia mais barata que a sua distribuidora.</>}
      </p>
      {modo !== 'completo' ? (
        economia > 0 && (melhor.id === contratada
          ? <p className="mt-3 text-center font-extrabold text-ciano">Contratada</p>
          : <button onClick={() => aoContratar(melhor.id)} className="botao mt-3 w-full bg-marca text-sobre-marca">Contratar a {melhor.nomeCurto}</button>)
      ) : (
        <ul className="mt-3 divide-y divide-borda">
          <li className="flex items-center gap-3 py-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-fundo-2"><Icone nome="UtilityPole" size={18} /></span>
            <span className="flex-1 font-bold">Sua distribuidora (hoje)</span>
            <b className="tabular-nums">{brl(total)}</b>
          </li>
          {empresas.map((e) => {
            const diferenca = e.conta - total
            return (
              <li key={e.id} className="py-3">
                <div className="flex items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-fundo-2"><Icone nome={e.icone} size={18} /></span>
                  <span className="min-w-0 flex-1 leading-tight">
                    <span className="block font-bold">{e.nomeCurto}</span>
                    {e.nivel !== 'nenhum' && <span className="inline-flex items-center gap-1 text-xs font-semibold text-suave"><Radar size={12} aria-hidden="true" /> exige sensor</span>}
                  </span>
                  <span className="text-right leading-tight">
                    <b className="block tabular-nums">{brl(e.conta)}</b>
                    <span className={`text-xs font-bold ${diferenca < 0 ? 'text-ciano' : 'text-suave'}`}>{diferenca < 0 ? `${brl(-diferenca)} a menos` : `${brl(diferenca)} a mais`}</span>
                  </span>
                  {e.id === contratada
                    ? <span className="w-24 shrink-0 text-center text-xs font-extrabold text-ciano">Contratada</span>
                    : <button onClick={() => aoContratar(e.id)} className="botao min-h-10 w-24 shrink-0 bg-fundo-2 px-2 text-sm text-marca" aria-label={`Contratar ${e.nome}`}>Contratar</button>}
                </div>
                <ul className="mt-2 ml-12 flex flex-wrap gap-1.5 text-xs font-bold">
                  {e.vantagens.map((v) => <li key={v} className="rounded-full bg-[#1f8a4c]/20 px-2 py-0.5 text-[#2fbf6b]">+ {v}</li>)}
                  {e.desvantagens.map((v) => <li key={v} className="rounded-full bg-[#c0392b]/20 px-2 py-0.5 text-[#ff6b5b]">− {v}</li>)}
                </ul>
              </li>
            )
          })}
        </ul>
      )}
      <button onClick={() => ir('empresas')} className="botao mt-3 min-h-11 w-full bg-fundo-2 text-marca">
        Ver o relatório de 3 meses <ChevronRight size={20} aria-hidden="true" />
      </button>
    </section>
  )
}

// No lugar da Tarifa Branca: como cobra a empresa que a pessoa contratou na lista
function SuaEmpresa({ empresa, consumo, aoSair }) {
  const { dados: d } = useApp()
  if (!empresa) return (
    <section className="cartao">
      <h2 className="text-lg leading-tight font-black">Sua empresa de energia</h2>
      <p className="mt-2 font-semibold text-suave">Você está na distribuidora. Toque em <b className="text-texto">Contratar</b> numa empresa da lista para ver como ela cobra.</p>
    </section>
  )
  const c = empresa.cobranca
  const ponta = d.casa ? 0 : parteNaPonta(d)
  const regras = c.tipo === 'horario'
    ? [['Das 18h às 21h', `${brl(c.ponta)}/kWh`], ['Madrugada (0h às 6h)', `${brl(c.madrugada)}/kWh`], ['Resto do dia', `${brl(c.normal)}/kWh`]]
    : c.tipo === 'pacote'
      ? [['Pacote do mês', brl(c.valor)], ['Inclui', kwh(c.franquiaKwh)], ['Cada kWh a mais', brl(c.excedente)]]
      : [['Preço do kWh', brl(empresa.precoKwh)], ...(c.desconto ? [['Desconto', pct(c.desconto)]] : [])]
  if (empresa.taxaFixa) regras.push(['Taxa fixa por mês', brl(empresa.taxaFixa)])
  regras.push(['Fidelidade', empresa.fidelidadeMeses ? `${empresa.fidelidadeMeses} meses${empresa.multaSaida ? ', com multa' : ''}` : 'Nenhuma'], ['Origem', empresa.origem])
  return (
    <section className="cartao">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-ciano/20"><Icone nome={empresa.icone} size={22} /></span>
        <div className="flex-1">
          <p className="text-sm font-bold text-suave">Sua empresa de energia</p>
          <h2 className="text-lg leading-tight font-black">{empresa.nome.replace(' (fictícia)', '')}</h2>
        </div>
      </div>
      <p className="mt-3 font-semibold">{empresa.resumo}</p>
      <dl className="mt-2 divide-y divide-borda text-sm">
        {regras.map(([nome, valor]) => (
          <div key={nome} className="flex justify-between gap-3 py-1.5"><dt className="text-suave">{nome}</dt><dd className="font-bold">{valor}</dd></div>
        ))}
      </dl>
      {c.tipo === 'horario' && !d.casa && <p className="mt-2 text-sm font-semibold text-suave">{pct(ponta)} do seu consumo cai das 18h às 21h, o horário mais caro dela.</p>}
      <p className="mt-2 font-semibold">Seu último mês nela: <b>{brl(energiaNaEmpresa(consumo, empresa, d.casa ? undefined : perfilDeHorario(d)) + d.contaAnterior.taxas.total)}</b></p>
      <button onClick={aoSair} className="mt-2 text-sm font-bold text-marca underline">Voltar para a distribuidora</button>
    </section>
  )
}
