import { aparelhos, comodos, mesSimulado, tarifa } from './casaDemo.js'

// Dica de economia para cada aparelho da casa de demonstração (o primeiro nome que bater)
const DICAS = [
  ['Chuveiro', 'Banho de 8 minutos e a chave no "verão" nos dias quentes. É o que mais pesa na conta.'],
  ['Geladeira', 'Não deixe a porta aberta e confira a borracha: uma folha de papel presa na porta não pode escorregar.'],
  ['Freezer', 'Mantenha cheio e descongele quando o gelo passar de meio dedo: gelo grosso faz o motor trabalhar mais.'],
  ['Forno', 'Para pouca comida, o micro-ondas gasta bem menos que o forno.'],
  ['Cooktop', 'Tampe a panela: a água ferve mais rápido e a boca fica menos tempo ligada.'],
  ['Micro-ondas', 'Use para esquentar porções pequenas no lugar do forno.'],
  ['TV', 'Tire da tomada ou use uma régua com botão: em espera a noite toda ela continua gastando.'],
  ['Luz', 'Apague ao sair do cômodo. LED já é a lâmpada que menos gasta.'],
]
export const dicaDoAparelho = (nome) => DICAS.find(([chave]) => nome.startsWith(chave))?.[1] ?? 'Desligue quando ninguém estiver usando.'

// Relatório do mês da casa de demonstração: consumo por aparelho e por cômodo, e a comparação
// com o mês anterior (se já houve um fechamento) ou com um mês típico desta casa.
export function relatorioDemo(kwhDoMes, kwhAnterior = null) {
  const doMes = new Map(kwhDoMes.map((a) => [a.id, a.kwh]))
  const itens = aparelhos.map((a) => {
    const kwh = doMes.get(a.id) ?? 0
    return { id: a.id, nome: a.nome, comodo: comodos[a.comodo].nome, automatico: a.automatico, kwh, custo: kwh * tarifa }
  })
  const kwh = itens.reduce((s, a) => s + a.kwh, 0)
  const ranking = itens.filter((a) => a.kwh > 0).sort((a, b) => b.kwh - a.kwh)
  const porComodo = comodos
    .map((c) => ({ nome: c.nome, custo: itens.filter((a) => a.comodo === c.nome).reduce((s, a) => s + a.custo, 0) }))
    .filter((c) => c.custo > 0)
    .sort((a, b) => b.custo - a.custo)
  const kwhReferencia = kwhAnterior ? kwhAnterior.reduce((s, a) => s + a.kwh, 0) : mesSimulado().kwh
  return {
    kwh,
    custo: kwh * tarifa,
    ranking,
    porComodo,
    referencia: { custo: kwhReferencia * tarifa, rotulo: kwhAnterior ? 'o mês anterior' : 'um mês típico desta casa' },
    variacao: kwh / kwhReferencia - 1,
  }
}
