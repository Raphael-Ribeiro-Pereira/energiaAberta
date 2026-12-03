import { useState } from 'react'
import { Banknote, Hourglass, Leaf, Lock, Phone, Star, TrendingUp, TriangleAlert, Trophy } from 'lucide-react'
import { useApp } from '../estado.jsx'
import { calcularConta, energiaNaEmpresa, nomeDoNivel, perfilDeHorario } from '../lib/conta'
import { brl, brl0, kwh, num } from '../lib/formato'
import dados from '../data/ofertas.json'
import Tela from '../components/Tela.jsx'
import Icone from '../components/Icone.jsx'
import { iconeDaCor } from '../components/LinhaAparelho.jsx'

const CRITERIOS = [
  { Desenho: Hourglass, nome: 'Fidelidade', texto: 'quanto tempo você fica preso ao contrato' },
  { Desenho: Banknote, nome: 'Multa', texto: 'quanto custa sair antes do prazo' },
  { Desenho: Leaf, nome: 'Origem', texto: 'se a energia é solar, eólica ou mistura da rede' },
  { Desenho: TrendingUp, nome: 'Reajuste', texto: 'como o preço muda com o tempo' },
  { Desenho: Phone, nome: 'Atendimento', texto: 'como resolver problemas' },
]

const FILTROS = [
  { id: 'livre', nome: 'Sem fidelidade', passa: (e) => e.fidelidadeMeses === 0 },
  { id: 'verde', nome: 'Só renovável', passa: (e) => e.renovavel },
]

// Fase 2: a conta da MESMA casa simulada em várias empresas fictícias.
export default function Comparador() {
  const { dados: d, ir } = useApp()
  const doMes = d.casa ? d.kwhPrevisto : Math.round(d.kwhPrevisto)
  const [consumo, setConsumo] = useState(doMes)
  const [filtros, setFiltros] = useState([])
  const [abertaId, setAbertaId] = useState(null)

  const maximo = Math.max(600, Math.ceil(doMes))
  const minimo = Math.min(100, Math.floor(doMes))
  const consumoValido = Math.min(maximo, Math.max(minimo, Number(consumo) || doMes))
  const contaHoje = calcularConta({ kwh: consumoValido, tarifaKwh: d.tarifa, taxas: d.taxas })
  const hoje = contaHoje.energia
  const perfil = d.casa ? undefined : perfilDeHorario(d)
  const empresas = dados.empresas
    .filter((e) => !d.casa || e.cobranca.tipo !== 'horario') // sem medição por hora não dá para comparar
    .filter((e) => filtros.every((id) => FILTROS.find((f) => f.id === id).passa(e)))
    .map((e) => ({ ...e, conta: energiaNaEmpresa(consumoValido, e, perfil) }))
    .sort((a, b) => a.conta - b.conta)
  const maior = Math.max(hoje, ...empresas.map((e) => e.conta))
  const melhor = empresas[0]

  const alternar = (id) => setFiltros((lista) => (lista.includes(id) ? lista.filter((x) => x !== id) : [...lista, id]))

  return (
    <Tela ampla titulo="Comparar fornecedores" subtitulo="Sua conta simulada em várias empresas (fictícias)" voltar="mais">
      <p className="mb-4 flex items-start gap-2 rounded-2xl border-2 border-dashed border-laranja/70 p-3 font-semibold">
        <Lock size={20} aria-hidden="true" className="mt-0.5 shrink-0" />
        O decreto fixa 25/11/2028 para abertura residencial em baixa tensão. Empresas e preços são fictícios.
      </p>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1fr_1.4fr]">
        {/* painel de controle: consumo e filtros */}
        <div className="space-y-4">
          <section className="cartao">
            <label htmlFor="consumo" className="text-sm font-bold text-suave">
              Consumo por mês
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <input aria-label="Consumo mensal em kWh" type="number" min={minimo} max={maximo} step="any"
                value={consumo} onChange={e => setConsumo(e.target.value)} onBlur={() => setConsumo(Math.min(maximo, Math.max(minimo, Number(consumo) || doMes)))}
                className="min-w-0 w-32 rounded-xl border border-borda bg-fundo-2 p-2 text-xl font-bold" />
              <span>kWh/mês</span>
            </div>
            <input
              id="consumo"
              type="range"
              min={minimo}
              max={maximo}
              step="1"
              value={consumoValido}
              onChange={(e) => setConsumo(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--marca)]"
            />
            <div className="flex justify-between text-xs font-bold text-suave">
              <span>{kwh(minimo)}</span>
              <span>{kwh(maximo)}</span>
            </div>
            <button onClick={() => setConsumo(doMes)} className="mt-2 text-sm font-extrabold text-marca underline">
              Usar o consumo do meu painel ({kwh(d.kwhPrevisto)})
            </button>
          </section>

          <section className="cartao">
            <p className="text-sm font-bold text-suave">Energia na distribuidora</p>
            <p className="text-3xl font-black">
              {brl(hoje)}
              <span className="text-base font-bold text-suave"> por mês</span>
            </p>
            <p className="font-semibold text-suave">
              Total de referência com taxas: {brl(contaHoje.total)}
            </p>
            {melhor && melhor.conta < hoje && (
              <p className="mt-3 flex items-start gap-2 rounded-2xl bg-ciano/10 p-3 font-semibold">
                <Trophy size={20} aria-hidden="true" className="mt-0.5 shrink-0" style={{ color: iconeDaCor('var(--ciano)') }} />
                <span>
                                    Menor preço simulado da energia: <b>{melhor.nome}</b>, {brl(hoje - melhor.conta)} a menos por mês.
                  {' '}Instalação exigida: {nomeDoNivel(melhor.nivel)}. {melhor.condicao}
                  {melhor.nivel !== 'nenhum' && ' O custo da instalação fica fora da comparação.'}
                </span>
              </p>
            )}
            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filtros">
              {FILTROS.map((f) => (
                <button
                  key={f.id}
                  onClick={() => alternar(f.id)}
                  aria-pressed={filtros.includes(f.id)}
                  className={`min-h-11 rounded-full border-2 px-3 text-sm font-bold ${filtros.includes(f.id) ? 'border-marca bg-marca text-sobre-marca' : 'border-borda'}`}
                >
                  {f.nome}
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* ranking: a mesma conta em cada empresa */}
        <section className="cartao">
          <h2 className="text-xl font-black">A mesma energia em cada empresa</h2>
          <p className="text-sm text-suave">Referência do painel: {d.mesNome}.</p>
          <p className="font-semibold text-suave">Da mais barata para a mais cara. Toque para ver as condições. {d.casa && "A oferta por horário exige dados de consumo por hora."}</p>
          <ul className="mt-4 space-y-3">
            <li className="rounded-2xl bg-fundo-2 p-3">
              <Linha nome={dados.hoje.nome} icone="UtilityPole" conta={hoje} largura={hoje / maior} cor="var(--g6)" />
            </li>
            {empresas.map((e, i) => (
              <li key={e.id} className={`rounded-2xl border-2 ${i === 0 ? 'border-ciano' : 'border-transparent'}`}>
                <button onClick={() => setAbertaId(abertaId === e.id ? null : e.id)} aria-expanded={abertaId === e.id} className="w-full p-3 text-left">
                  <Linha nome={e.nome} icone={e.icone} conta={e.conta} largura={e.conta / maior} cor={i === 0 ? 'var(--ciano)' : 'var(--marca)'} diferenca={e.conta - hoje} />
                  <span className="mt-2 block text-sm text-suave">Instalação {nomeDoNivel(e.nivel)} · {e.fidelidadeMeses ? e.fidelidadeMeses + ' meses de fidelidade' : 'sem fidelidade'}. {e.condicao}</span>
                </button>
                {abertaId === e.id && (
                  <div className="grid animate-entrar grid-cols-2 gap-2 px-3 pb-3 text-center text-sm font-extrabold sm:grid-cols-4">
                    <Condicao valor={nomeDoNivel(e.nivel)} nome="instalação exigida" />
                    <Condicao valor={e.taxaFixa ? brl(e.taxaFixa) : 'Sem taxa'} nome="taxa fixa/mês" />
                    <Condicao valor={e.fidelidadeMeses ? `${e.fidelidadeMeses} meses${e.multaSaida ? ' + multa' : ''}` : 'Nenhuma'} nome="fidelidade" />
                    <Condicao
                      valor={
                        <span className="inline-flex items-center gap-1">
                          <Star size={14} fill="currentColor" aria-hidden="true" /> {num(e.atendimento, 1)}
                        </span>
                      }
                      nome="atendimento"
                    />
                    <p className="col-span-2 text-left font-semibold text-suave sm:col-span-4">
                      Cobrança: {e.resumo}. Origem: {e.origem} (exemplo). {e.condicao}
                    </p>
                  </div>
                )}
              </li>
            ))}
            {!empresas.length && <li className="font-semibold text-suave">Nenhuma empresa com esses filtros.</li>}
          </ul>
          <p className="mt-3 text-sm font-semibold text-suave">Só a parte de energia. As taxas (iluminação pública etc.) não mudam ao trocar de fornecedor (estimativa).</p>
        </section>
      </div>

      <div className="mt-4 grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <section className="cartao flex items-start gap-3 border-2 border-laranja bg-laranja/10">
          <TriangleAlert size={28} aria-hidden="true" className="shrink-0" style={{ color: iconeDaCor('var(--laranja)') }} />
          <div>
            <h2 className="text-lg font-black">E se eu quiser voltar para a distribuidora?</h2>
            <p className="font-semibold">
                            Para consumidores em baixa tensão, o retorno ao mercado regulado é garantido com aviso à distribuidora um ano antes. O prazo pode ser reduzido pela distribuidora ou pela regulação da ANEEL.
              {' '}<a className="underline" href="https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/d13097.htm#art5">Decreto nº 13.097, art. 5º</a>.
            </p>
          </div>
        </section>
        <section className="cartao">
          <h2 className="text-xl font-black">O que olhar além do preço</h2>
          <ul className="mt-2 space-y-2 font-semibold">
            {CRITERIOS.map(({ Desenho, nome, texto }) => (
              <li key={nome} className="flex items-start gap-2">
                <Desenho size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-marca" />
                <span>
                  <b>{nome}:</b> {texto}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <button onClick={() => ir('interesse')} className="botao mt-5 w-full bg-marca text-lg text-sobre-marca lg:w-auto">
        Responder pesquisa da demonstração
      </button>
    </Tela>
  )
}

function Linha({ nome, icone, conta, largura, cor, diferenca }) {
  return (
    <>
      <span className="flex flex-wrap items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-cartao">
          <Icone nome={icone} size={22} />
        </span>
        <span className="min-w-24 flex-1 font-extrabold [overflow-wrap:anywhere]">{nome}</span>
        <span className="ml-auto text-right">
          <b className="block text-xl font-black tabular-nums">{brl(conta)}</b>
          {diferenca !== undefined && (
            <span className="text-xs font-bold text-suave">{diferenca < 0 ? `${brl0(-diferenca)} a menos` : `${brl0(diferenca)} a mais`}</span>
          )}
        </span>
      </span>
      <span className="mt-2 block h-2.5 overflow-hidden rounded-full bg-borda/60">
        <span className="block h-full rounded-full transition-[width] duration-500" style={{ width: `${largura * 100}%`, background: cor }} />
      </span>
    </>
  )
}

function Condicao({ valor, nome }) {
  return (
    <span className="rounded-xl bg-fundo-2 p-2">
      {valor}
      <span className="block font-semibold text-suave">{nome}</span>
    </span>
  )
}
