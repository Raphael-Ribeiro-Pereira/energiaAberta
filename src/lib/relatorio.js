import { aparelhos, comodos, mesSimulado, tarifa } from './casaDemo.js'

// Dica de economia para cada aparelho da casa de demonstração (o primeiro nome que bater)
const DICAS = [
  ['Chuveiro', 'Banho de 8 minutos e a chave no "verão" nos dias quentes. É o que mais pesa na conta.'],
  ['Geladeira', 'Não deixe a porta aberta e confira a borracha: uma folha de papel presa na porta não pode escorregar.'],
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

// Dicas do mês fechado: o que mais pesou (sem os que ficam sempre ligados), alerta de geladeira
// com defeito e uma dica extra mostrando o ganho que a casa já tem com as lâmpadas LED.
export function dicasDoMes(r) {
  // aparelhos iguais em cômodos diferentes (os dois chuveiros) viram uma dica só
  const porNome = new Map()
  for (const a of r.ranking.filter((a) => !a.automatico)) porNome.set(a.nome, { nome: a.nome, custo: (porNome.get(a.nome)?.custo ?? 0) + a.custo })
  const dicas = [...porNome.values()].sort((x, y) => y.custo - x.custo).slice(0, 3).map((a) => ({
    titulo: `${a.nome}: usar 20% menos economiza ${dinheiro(a.custo * 0.2)} por mês`, texto: dicaDoAparelho(a.nome),
  }))
  // geladeira e freezer ficam ligados o mesmo tempo: se a geladeira gasta muito mais que o freezer, algo está errado
  const geladeira = r.ranking.find((a) => a.nome === 'Geladeira')
  const freezer = r.ranking.find((a) => a.nome === 'Freezer')
  if (geladeira && freezer && geladeira.kwh > 2 * freezer.kwh) {
    const normal = freezer.kwh * (50 / 45)
    dicas.unshift({ alerta: true, titulo: `Sua geladeira gastou ${dinheiro((geladeira.kwh - normal) * tarifa)} a mais que o normal`,
      texto: 'Pode ser borracha da porta gasta, gelo acumulado ou defeito no motor. Uma visita técnica costuma sair mais barata que esse rombo todo mês.' })
  }
  const luz = r.ranking.filter((a) => a.nome === 'Luz LED').reduce((s, a) => s + a.kwh, 0)
  if (luz > 0) dicas.push({ extra: true, titulo: `Dica extra: suas luzes LED economizaram ${dinheiro(luz * (60 / 9 - 1) * tarifa)}`,
    texto: 'Com lâmpadas comuns (60 W) no lugar das LED (9 W), a mesma luz teria custado esse valor a mais neste mês.' })
  return dicas
}
const dinheiro = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
