import { useState } from 'react'
import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, XAxis } from 'recharts'
import { ChevronRight, CircleHelp, HandCoins } from 'lucide-react'
import { useApp } from '../estado.jsx'
import { TARIFA } from '../lib/simulador'
import { calcularConta } from '../lib/conta'
import { brl, kwh, num } from '../lib/formato'
import { eixo } from '../lib/graficos'
import fatura from '../data/fatura.json'
import Tela from '../components/Tela.jsx'
import Folha from '../components/Folha.jsx'
import Faisca from '../components/Faisca.jsx'
import Chave from '../components/Chave.jsx'

// "Raio-X" da conta de luz: cada parte tem um "?" que explica em palavras simples
export default function Conta() {
  const { dados: d, ir } = useApp()
  const [termo, setTermo] = useState(null)
  const [tudo, setTudo] = useState(false) // mostra todas as explicações de uma vez (bom para projetar)

  const { consumo, energia, total } = calcularConta(d)
  const vencimento = new Date(d.agora.getFullYear(), d.agora.getMonth(), 15).toLocaleDateString('pt-BR')
  const historico = d.historico.map((h, i) => ({ ...h, ultimo: i === d.historico.length - 1 }))
  const linha = { tudo, aoAjuda: setTermo }

  return (
    <Tela titulo="Sua conta, explicada" subtitulo="Toque no ? para entender cada parte. Conta fictícia.">
      <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl bg-fundo-2 p-3">
        <span className="font-extrabold">Mostrar todas as explicações</span>
        <Chave ligada={tudo} aoMudar={setTudo} rotulo="Mostrar todas as explicações" />
      </div>

      <article className="overflow-hidden rounded-[1.5rem] border border-borda bg-cartao shadow-lg">
        <header className="bg-marca p-4 text-sobre-marca">
          <p className="text-sm font-bold opacity-85">{fatura.distribuidora}</p>
          <p className="text-2xl font-black">Conta de {d.mesAnteriorNome}</p>
          <p className="text-sm font-bold opacity-85">{fatura.classe}</p>
        </header>
        <div className="px-4 pb-4">
          <Linha id="instalacao" rotulo="Nº da instalação" valor={fatura.instalacao} {...linha} />
          <Linha id="vencimento" rotulo="Vencimento" valor={vencimento} {...linha} />
          <Linha id="leitura" rotulo="Leituras do medidor" valor={`${num(fatura.leituraAnterior)} → ${num(fatura.leituraAnterior + consumo)}`} {...linha} />
          <Linha id="kwh" rotulo="Consumo do mês" valor={kwh(consumo)} destaque {...linha} />
          <Linha id="historico" rotulo="Histórico (kWh)" {...linha}>
            <div className="h-32">
              <ResponsiveContainer>
                <BarChart data={historico} margin={{ top: 22, right: 0, left: 0, bottom: 0 }}>
                  <XAxis dataKey="mes" {...eixo} />
                  <Bar dataKey="kwh" radius={[6, 6, 0, 0]}>
                    {historico.map((h) => (
                      <Cell key={h.mes} fill={h.ultimo ? 'var(--amarelo)' : 'var(--logo-claro)'} />
                    ))}
                    <LabelList dataKey="kwh" position="top" formatter={(v) => num(v)} fill="var(--texto)" fontSize={12} fontWeight={800} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Linha>

          <h3 className="mt-2 border-t-2 border-borda pt-3 text-lg font-black">O que você está pagando</h3>
          <Linha id="consumo" rotulo={`Energia (${consumo} kWh × ${brl(TARIFA)})`} valor={brl(energia)} {...linha} />
          <Linha id="bandeira" rotulo={`Bandeira ${fatura.bandeira.cor}`} valor={brl(fatura.bandeira.valor)} {...linha} />
          <Linha id="iluminacao" rotulo="Iluminação pública" valor={brl(fatura.iluminacaoPublica)} {...linha} />
          <Linha id="impostos" rotulo="Impostos (ICMS, PIS/COFINS)" valor="já incluídos" {...linha} />
          <div className="mt-2 flex items-center justify-between gap-2 rounded-2xl bg-amarelo/20 p-3">
            <span className="text-lg font-black">Total a pagar</span>
            <span className="text-3xl font-black tabular-nums">{brl(total)}</span>
          </div>
        </div>
      </article>

      <button onClick={() => ir('caminho/dinheiro')} className="cartao mt-4 flex w-full items-center gap-3 text-left">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-amarelo text-[#1E2226]">
          <HandCoins size={26} aria-hidden="true" />
        </span>
        <span className="flex-1">
          <span className="block text-lg leading-tight font-extrabold">Para onde vai o seu dinheiro?</span>
          <span className="text-sm font-semibold text-suave">Veja a conta dividida pelo caminho da energia</span>
        </span>
        <ChevronRight className="text-suave" aria-hidden="true" />
      </button>

      <section className="cartao mt-4 border-l-8" style={{ borderLeftColor: 'var(--ciano)' }}>
        <h2 className="text-xl font-black">Dá pra pagar menos?</h2>
        <p className="mt-1 font-semibold">
          Famílias inscritas no <b>CadÚnico</b> e com renda baixa podem ter direito à <b>Tarifa Social de Energia Elétrica</b>, um desconto na conta de luz.
        </p>
        <p className="mt-1 font-semibold text-suave">Pergunte à sua distribuidora ou no CRAS da sua cidade.</p>
      </section>
      <p className="mt-3 text-sm font-semibold text-suave">Conta fictícia, com valores de exemplo. Não são tarifas reais.</p>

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

// Uma linha da conta com o botão "?" de explicação
function Linha({ id, rotulo, valor, destaque = false, tudo, aoAjuda, children }) {
  const termo = fatura.termos[id]
  return (
    <div className="border-t border-dashed border-borda py-2.5 first:border-t-0">
      <div className="flex items-center gap-2">
        <span className="flex-1 font-bold">{rotulo}</span>
        {valor && <span className={`text-right tabular-nums ${destaque ? 'text-2xl font-black' : 'text-lg font-extrabold'}`}>{valor}</span>}
        <button onClick={() => aoAjuda(id)} aria-label={`O que é: ${termo.titulo}?`} className="grid size-10 shrink-0 place-items-center rounded-full text-marca hover:bg-fundo-2">
          <CircleHelp size={24} aria-hidden="true" />
        </button>
      </div>
      {tudo && <p className="mt-1 animate-entrar rounded-xl bg-amarelo/10 p-2 text-[0.95rem] font-semibold">{termo.texto}</p>}
      {children}
    </div>
  )
}
