import { useState } from 'react'
import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, XAxis } from 'recharts'
import { ChevronRight, CircleHelp, Clock, Route } from 'lucide-react'
import { useApp } from '../estado.jsx'
import { TARIFA } from '../lib/simulador'
import { calcularConta, destinosDaConta, parteNaPonta, simularTarifaBranca, TARIFA_BRANCA } from '../lib/conta'
import { brl, kwh, num, pct } from '../lib/formato'
import { eixo } from '../lib/graficos'
import fatura from '../data/fatura.json'
import Tela from '../components/Tela.jsx'
import Folha from '../components/Folha.jsx'
import Faisca from '../components/Faisca.jsx'
import Icone from '../components/Icone.jsx'

// A conta de luz como ela é: o valor que a pessoa paga, dividido entre os lugares para onde o dinheiro vai.
// Cada linha tem um "?" que explica em palavras simples.
export default function Conta() {
  const { dados: d, ir } = useApp()
  const [termo, setTermo] = useState(null)

  const { consumo, total } = calcularConta(d)
  const destinos = destinosDaConta(d)
  const ponta = parteNaPonta(d)
  const branca = simularTarifaBranca(consumo, ponta)
  const vencimento = new Date(d.agora.getFullYear(), d.agora.getMonth(), 15).toLocaleDateString('pt-BR')
  const historico = d.historico.map((h, i) => ({ ...h, ultimo: i === d.historico.length - 1 }))

  return (
    <Tela ampla titulo="Sua conta" subtitulo="Toque no ? para entender cada parte. Conta fictícia.">
      <div className="grid items-start gap-4 lg:grid-cols-[1.2fr_1fr]">
        {/* a conta "sai da impressora" ao abrir a tela */}
        <article className="animate-imprimir overflow-hidden rounded-3xl border border-borda bg-cartao shadow-lg">
          <header className="bg-marca p-4 text-sobre-marca">
            <p className="text-sm font-bold opacity-85">
              {fatura.distribuidora} · {fatura.classe}
            </p>
            <p className="mt-1 text-sm font-bold opacity-85">Conta de {d.mesAnteriorNome} · vence em {vencimento}</p>
            <p className="mt-2 text-sm font-bold opacity-85">Total a pagar</p>
            <p className="text-5xl font-black">{brl(total)}</p>
          </header>

          <div className="px-4 pt-4 pb-2">
            <h2 className="text-lg font-black">Para onde vai o seu dinheiro</h2>
            {/* barra dividida: cada pedaço tem o tamanho da sua parte na conta */}
            <div aria-hidden="true" className="mt-3 flex h-4 gap-0.5 overflow-hidden rounded-full">
              {destinos.map((x) => (
                <span key={x.id} style={{ flex: x.valor, background: x.cor }} />
              ))}
            </div>
            <ul className="mt-2">
              {destinos.map((x) => (
                <li key={x.id} className="flex items-center gap-3 border-t border-dashed border-borda py-2 first:border-t-0">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl" style={{ background: `color-mix(in srgb, ${x.cor} 20%, transparent)` }}>
                    <Icone nome={x.icone} size={18} />
                  </span>
                  <span className="min-w-0 flex-1 leading-tight">
                    <span className="block font-bold">{x.nome}</span>
                    <span className="text-sm font-semibold text-suave">{pct(x.valor / total)} da conta</span>
                  </span>
                  <span className="text-lg font-extrabold tabular-nums">{brl(x.valor)}</span>
                  <Ajuda id={x.id} aoAjuda={setTermo} />
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t-2 border-borda bg-fundo-2/50 px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="flex-1 font-bold">Consumo do mês</span>
              <span className="text-xl font-black tabular-nums">{kwh(consumo)}</span>
              <Ajuda id="kwh" aoAjuda={setTermo} />
            </div>
            <div className="flex items-center gap-3">
              <span className="flex-1 text-sm font-semibold text-suave">
                Leituras {num(fatura.leituraAnterior)} → {num(fatura.leituraAnterior + consumo)} · {brl(TARIFA)} por kWh (exemplo)
              </span>
              <Ajuda id="leitura" aoAjuda={setTermo} />
            </div>
            <div className="flex items-center gap-3">
              <span className="flex-1 text-sm font-semibold text-suave">Instalação nº {fatura.instalacao}</span>
              <Ajuda id="instalacao" aoAjuda={setTermo} />
            </div>
          </div>
        </article>

        <div className="space-y-4">
          {/* simulação da taxa do horário de ponta (Tarifa Branca) */}
          <section className="cartao">
            <div className="flex items-start gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-amarelo/20">
                <Clock size={22} aria-hidden="true" />
              </span>
              <div className="flex-1">
                <h2 className="text-lg leading-tight font-black">Taxa do horário de ponta</h2>
                <p className="text-sm font-semibold text-suave">{pct(ponta)} do seu consumo é entre 18h e 21h</p>
              </div>
              <Ajuda id="ponta" aoAjuda={setTermo} />
            </div>
            <p className="mt-3 font-semibold">
              Na sua tarifa atual, o horário não muda o preço. Na <b>Tarifa Branca</b> (ponta {brl(TARIFA_BRANCA.ponta)}/kWh, fora dela {brl(TARIFA_BRANCA.fora)}/kWh, exemplo),
              esta conta ficaria{' '}
              <b>
                {brl(Math.abs(branca.diferenca))} {branca.diferenca > 0 ? 'mais cara' : 'mais barata'}
              </b>
              .
            </p>
            <p className="mt-2 text-sm font-semibold text-suave">Tirar o banho e a máquina de lavar do horário de ponta é o que mais muda esse valor.</p>
          </section>

          <section className="cartao">
            <div className="flex items-center gap-3">
              <h2 className="flex-1 text-lg font-black">Histórico (kWh)</h2>
              <Ajuda id="historico" aoAjuda={setTermo} />
            </div>
            <div className="mt-1 h-36">
              <ResponsiveContainer>
                <BarChart data={historico} margin={{ top: 22, right: 0, left: 0, bottom: 0 }}>
                  <XAxis dataKey="mes" {...eixo} />
                  <Bar dataKey="kwh" radius={[4, 4, 0, 0]} maxBarSize={26}>
                    {historico.map((h) => (
                      <Cell key={h.mes} fill={h.ultimo ? 'var(--amarelo)' : 'var(--logo-claro)'} />
                    ))}
                    <LabelList dataKey="kwh" position="top" formatter={(v) => num(v)} fill="var(--texto)" fontSize={12} fontWeight={800} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <button onClick={() => ir('caminho')} className="cartao flex w-full items-center gap-3 text-left">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-amarelo text-[#1E2226]">
              <Route size={26} aria-hidden="true" />
            </span>
            <span className="flex-1">
              <span className="block text-lg leading-tight font-extrabold">Ver o caminho do dinheiro no mapa</span>
              <span className="text-sm font-semibold text-suave">Da usina até a sua casa, barreira por barreira</span>
            </span>
            <ChevronRight className="text-suave" aria-hidden="true" />
          </button>

          <section className="cartao border-l-8" style={{ borderLeftColor: 'var(--ciano)' }}>
            <h2 className="text-lg font-black">Dá pra pagar menos?</h2>
            <p className="mt-1 font-semibold">
              Famílias inscritas no <b>CadÚnico</b> e com renda baixa podem ter direito à <b>Tarifa Social de Energia Elétrica</b>, um desconto na conta de luz.
            </p>
            <p className="mt-1 font-semibold text-suave">Pergunte à sua distribuidora ou no CRAS da sua cidade.</p>
          </section>
        </div>
      </div>
      <p className="mt-3 text-sm font-semibold text-suave">Conta fictícia: a divisão do dinheiro e os preços são exemplos, não tarifas reais.</p>

      <Folha aberta={!!termo} aoFechar={() => setTermo(null)} titulo={termo ? fatura.termos[termo].titulo : ''}>
        {termo && (
          <div className="flex items-start gap-3">
            <Faisca tamanho={52} />
            <p className="text-lg font-semibold">{fatura.termos[termo].texto}</p>
          </div>
        )}
      </Folha>
    </Tela>
  )
}

function Ajuda({ id, aoAjuda }) {
  return (
    <button onClick={() => aoAjuda(id)} aria-label={`O que é: ${fatura.termos[id].titulo}?`} className="grid size-10 shrink-0 place-items-center rounded-full text-marca hover:bg-fundo-2">
      <CircleHelp size={22} aria-hidden="true" />
    </button>
  )
}
