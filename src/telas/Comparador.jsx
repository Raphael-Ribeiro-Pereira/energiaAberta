import { useState } from 'react'
import { Banknote, Hourglass, Leaf, Lock, Phone, Star, TrendingUp, TriangleAlert, Trophy } from 'lucide-react'
import { useApp } from '../estado.jsx'
import { calcularConta, energiaNaEmpresa, nomeDoNivel, perfilDeHorario } from '../lib/conta'
import { brl, brl0, kwh, num } from '../lib/formato'
import dados from '../data/ofertas.json'
import Tela from '../components/Tela.jsx'
import Icone from '../components/Icone.jsx'
import NumeroAnimado from '../components/NumeroAnimado.jsx'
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

  // no consumo do mês, este total é o mesmo do Início
  const contaHoje = calcularConta({ kwh: consumo, tarifaKwh: d.tarifa, taxas: d.taxas })
  const hoje = contaHoje.energia
  const maximo = Math.max(600, Math.ceil(doMes))
  const minimo = Math.min(100, Math.floor(doMes))
  const perfil = d.casa ? undefined : perfilDeHorario(d)
  const empresas = dados.empresas
    .filter((e) => !d.casa || e.cobranca.tipo !== 'horario') // sem medição por hora não dá para comparar
    .filter((e) => filtros.every((id) => FILTROS.find((f) => f.id === id).passa(e)))
    .map((e) => ({ ...e, conta: energiaNaEmpresa(consumo, e, perfil) }))
    .sort((a, b) => a.conta - b.conta)
  const maior = Math.max(hoje, ...empresas.map((e) => e.conta))
  const melhor = empresas[0]

  const alternar = (id) => setFiltros((lista) => (lista.includes(id) ? lista.filter((x) => x !== id) : [...lista, id]))

  return (
    <Tela ampla titulo="Comparar fornecedores" subtitulo="Sua conta simulada em várias empresas (fictícias)" voltar="mais">
      <p className="mb-4 flex items-start gap-2 rounded-2xl border-2 border-dashed border-laranja/70 p-3 font-semibold">
        <Lock size={20} aria-hidden="true" className="mt-0.5 shrink-0" />
        Disponível quando o mercado residencial abrir (previsão: nov/2028). Empresas e preços são de exemplo.
      </p>

      <div className="grid items-start gap-4 lg:grid-cols-[1fr_1.4fr]">
        {/* painel de controle: consumo e filtros */}
        <div className="space-y-4">
          <section className="cartao">
            <label htmlFor="consumo" className="text-sm font-bold text-suave">
              Consumo por mês
            </label>
            <p className="text-3xl font-black">{kwh(consumo)}</p>
            <input
              id="consumo"
              type="range"
              min={minimo}
              max={maximo}
              step="1"
              value={consumo}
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
            <p className="text-sm font-bold text-suave">Hoje, na distribuidora</p>
            <p className="text-3xl font-black">
              <NumeroAnimado valor={contaHoje.total} formatar={brl0} />
              <span className="text-base font-bold text-suave"> por mês</span>
            </p>
            <p className="font-semibold text-suave">
              {brl0(contaHoje.energia)} de energia + {brl0(contaHoje.taxas.total)} de taxas
            </p>
            {melhor && melhor.conta < hoje && (
              <p className="mt-3 flex items-start gap-2 rounded-2xl bg-ciano/10 p-3 font-semibold">
                <Trophy size={20} aria-hidden="true" className="mt-0.5 shrink-0" style={{ color: iconeDaCor('var(--ciano)') }} />
                <span>
                  Na <b>{melhor.nome}</b>, a mesma casa pagaria, de energia, <b>{brl0(hoje - melhor.conta)}</b> a menos por mês, cerca de <b>{brl0((hoje - melhor.conta) * 12)}</b> por ano (exemplo, não garantido).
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
          <p className="font-semibold text-suave">Da mais barata para a mais cara. Toque para ver as condições.</p>
          <ul className="mt-4 space-y-3">
            <li className="rounded-2xl bg-fundo-2 p-3">
              <Linha nome={dados.hoje.nome} icone="UtilityPole" conta={hoje} largura={hoje / maior} cor="var(--g6)" />
            </li>
            {empresas.map((e, i) => (
              <li key={e.id} className={`rounded-2xl border-2 ${i === 0 ? 'border-ciano' : 'border-transparent'}`}>
                <button onClick={() => setAbertaId(abertaId === e.id ? null : e.id)} aria-expanded={abertaId === e.id} className="w-full p-3 text-left">
                  <Linha nome={e.nome} icone={e.icone} conta={e.conta} largura={e.conta / maior} cor={i === 0 ? 'var(--ciano)' : 'var(--marca)'} diferenca={e.conta - hoje} />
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
                      Cobrança: {e.resumo}. Origem: {e.origem} (exemplo)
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

      <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
        <section className="cartao flex items-start gap-3 border-2 border-laranja bg-laranja/10">
          <TriangleAlert size={28} aria-hidden="true" className="shrink-0" style={{ color: iconeDaCor('var(--laranja)') }} />
          <div>
            <h2 className="text-lg font-black">E se eu quiser voltar para a distribuidora?</h2>
            <p className="font-semibold">
              Regra de retorno ao mercado regulado: <b>a confirmar</b>. Antes de trocar, será importante saber se dá para voltar, em quanto tempo e com qual custo.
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
        Quero testar quando abrir
      </button>
    </Tela>
  )
}

function Linha({ nome, icone, conta, largura, cor, diferenca }) {
  return (
    <>
      <span className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-cartao">
          <Icone nome={icone} size={22} />
        </span>
        <span className="min-w-0 flex-1 font-extrabold">{nome}</span>
        <span className="text-right">
          <b className="block text-xl font-black tabular-nums">{brl0(conta)}</b>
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
