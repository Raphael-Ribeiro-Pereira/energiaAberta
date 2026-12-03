import { useState } from 'react'
import { ChevronDown, CircleCheck, CircleX, Lock, Scale } from 'lucide-react'
import { useApp } from '../estado.jsx'
import { ler } from '../lib/armazenamento'
import { energiaNaEmpresa, nomeDoNivel, NIVEIS, perfilDeHorario, relatorioDeTroca } from '../lib/conta'
import { brl, capitalizar } from '../lib/formato'
import ofertas from '../data/ofertas.json'
import fatura from '../data/fatura.json'
import Icone from './Icone.jsx'
import { iconeDaCor } from './LinhaAparelho.jsx'

const VEREDITOS = {
  vale: { Desenho: CircleCheck, cor: 'var(--ciano)', nome: 'Vale a pena' },
  talvez: { Desenho: Scale, cor: 'var(--amarelo)', nome: 'Talvez' },
  nao: { Desenho: CircleX, cor: 'var(--laranja)', nome: 'Não vale' },
}

// Tela "Dá pra pagar menos?": "este mês a sua distribuidora cobrou X, a outra cobraria Y" + relatório de 3 meses (vale trocar?)
export default function RelatorioTroca() {
  const { dados: d, sensor, ir } = useApp()
  const [abertaId, setAbertaId] = useState(null)
  // sem sensor conectado, a casa só tem o relógio da distribuidora
  const meuNivel = sensor ? ler('nivel', 'simples') : 'nenhum'

  // o relatório precisa de 3 meses de histórico, e a "Minha casa" tem só uma fatura
  if (d.casa)
    return (
      <section className="cartao">
        <p className="text-lg font-semibold">O relatório usa 3 meses de consumo, e a Minha casa tem uma fatura só. Ele aparece na demonstração.</p>
        <button onClick={() => ir('comparador')} className="botao mt-3 w-full bg-marca text-sobre-marca">
          Comparar a conta deste mês
        </button>
      </section>
    )

  const perfil = perfilDeHorario(d)
  const { total, energia } = d.contaAnterior
  const esteMes = ofertas.empresas.map((e) => ({ ...e, conta: energiaNaEmpresa(Math.round(d.kwhMesAnterior), e, perfil) })).sort((a, b) => a.conta - b.conta)
  const r = relatorioDeTroca(d, ofertas, meuNivel)
  const v = VEREDITOS[r.recomendada?.veredito ?? 'nao']
  const meses = r.meses.map((m) => capitalizar(m.mes)).join(', ')

  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <section className="cartao min-w-0">
        <h2 className="text-xl font-black">E se fosse outra empresa?</h2>
        <p className="font-semibold text-suave">
          Quando o mercado abrir (previsão: 2028), você vai poder escolher de quem compra a energia. Os fios e o poste continuam da distribuidora.
        </p>
        <p className="mt-3 rounded-2xl bg-fundo-2 p-3 text-lg font-semibold">
          Em {d.mesAnteriorNome}, a <b>{fatura.distribuidora}</b> cobrou <b>{brl(total)}</b>, sendo <b>{brl(energia)}</b> de energia. Pela mesma energia você pagaria (estimativa):
        </p>
        <ul className="mt-3 space-y-2">
          {esteMes.map((e) => {
            const diferenca = e.conta - energia
            const precisa = NIVEIS.indexOf(e.nivel) > NIVEIS.indexOf(meuNivel)
            return (
              <li key={e.id} className="rounded-2xl border-2 border-borda p-3">
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-fundo-2">
                    <Icone nome={e.icone} size={22} />
                  </span>
                  <span className="min-w-0 flex-1 leading-tight font-extrabold">{e.nome}</span>
                  <span className="shrink-0 text-right whitespace-nowrap">
                    <b className="block text-xl font-black tabular-nums">{brl(e.conta)}</b>
                    <span className="font-bold text-suave">{diferenca < 0 ? `${brl(-diferenca)} a menos` : `${brl(diferenca)} a mais`}</span>
                  </span>
                </div>
                <p className="mt-2 font-semibold text-suave">{e.resumo}</p>
                {e.nivel !== 'nenhum' && (
                  <p className={`mt-2 flex items-center gap-1.5 font-bold ${precisa ? '' : 'text-suave'}`}>
                    <Lock size={16} aria-hidden="true" className="shrink-0" style={{ color: precisa ? iconeDaCor('var(--laranja)') : undefined }} />
                    Exige instalação nível {nomeDoNivel(e.nivel)}
                    {precisa ? '' : ' (você já tem)'}
                  </p>
                )}
              </li>
            )
          })}
        </ul>
        <button onClick={() => ir('sensor')} className="mt-3 font-extrabold text-marca underline">
          Sua instalação: {meuNivel === 'nenhum' ? 'nenhum sensor' : `nível ${nomeDoNivel(meuNivel)}`}. Ver os níveis
        </button>
      </section>

      <section className="cartao min-w-0">
        <h2 className="text-xl font-black">Relatório de 3 meses: vale trocar?</h2>
        <p className="font-semibold text-suave">
          Baseado no seu consumo de {meses}. Com o sensor real, o relatório aparece depois de 3 meses de medição.
        </p>

        <div className="mt-3 flex items-start gap-3 rounded-2xl border-2 p-3" style={{ borderColor: v.cor, background: `color-mix(in srgb, ${v.cor} 12%, transparent)` }}>
          <v.Desenho size={32} aria-hidden="true" className="shrink-0" style={{ color: iconeDaCor(v.cor) }} />
          <div>
            <p className="text-xl leading-tight font-black">
              {!r.recomendada
                ? 'Não vale a pena trocar agora'
                : r.recomendada.veredito === 'vale'
                  ? `Vale a pena trocar para a ${r.recomendada.nome}`
                  : `Talvez valha a pena: ${r.recomendada.nome}`}
            </p>
            <p className="mt-1 font-semibold">
              {!r.recomendada
                ? `Nenhuma empresa economizaria pelo menos 5% com o seu consumo. Nos 3 meses você pagou ${brl(r.totalAtual)} de energia.`
                : r.recomendada.veredito === 'vale'
                  ? 'Ela foi mais barata nos 3 meses e você já tem tudo o que ela exige.'
                  : 'Ela economiza, mas depende de algo além do preço. Veja os motivos abaixo.'}
            </p>
          </div>
        </div>

        <h3 className="mt-4 text-lg font-black">Empresa por empresa</h3>
        <p className="font-semibold text-suave">Nos 3 meses você pagou {brl(r.totalAtual)} de energia. Toque para ver o porquê.</p>
        <ul className="mt-2 space-y-2">
          {r.opcoes.map((o) => {
            const vo = VEREDITOS[o.veredito]
            const aberta = abertaId === o.id
            return (
              <li key={o.id} className="rounded-2xl bg-fundo-2">
                <button onClick={() => setAbertaId(aberta ? null : o.id)} aria-expanded={aberta} className="flex w-full items-center gap-3 p-3 text-left">
                  <vo.Desenho size={24} aria-hidden="true" className="shrink-0" style={{ color: iconeDaCor(vo.cor) }} />
                  <span className="min-w-0 flex-1">
                    <span className="block leading-tight font-extrabold">{o.nome}</span>
                    <span className="font-bold text-suave">
                      {vo.nome} · {o.economia >= 0 ? `${brl(o.economia)} a menos` : `${brl(-o.economia)} a mais`}
                    </span>
                  </span>
                  <ChevronDown aria-hidden="true" className={`shrink-0 transition-transform ${aberta ? 'rotate-180' : ''}`} />
                </button>
                {aberta && (
                  <div className="animate-entrar px-3 pb-3">
                    <ul className="list-disc space-y-1 pl-5 font-semibold">
                      {o.motivos.map((m) => (
                        <li key={m}>{m}</li>
                      ))}
                    </ul>
                    <table className="mt-3 w-full text-left font-semibold">
                      <thead className="text-suave">
                        <tr>
                          <th className="py-1 font-bold">Mês</th>
                          <th className="py-1 text-right font-bold">Hoje</th>
                          <th className="py-1 text-right font-bold">Nela</th>
                        </tr>
                      </thead>
                      <tbody className="tabular-nums">
                        {r.meses.map((m, i) => (
                          <tr key={m.mes} className="border-t border-borda">
                            <td className="py-1">{capitalizar(m.mes)}</td>
                            <td className="py-1 text-right">{brl(r.atual[i])}</td>
                            <td className="py-1 text-right font-extrabold">{brl(o.contas[i])}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
        <p className="mt-3 text-sm font-semibold text-suave">Empresas, preços e condições fictícios. As taxas (iluminação pública etc.) não mudam ao trocar de fornecedor (estimativa).</p>
      </section>
    </div>
  )
}
