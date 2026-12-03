import { aparelhos, comodos, mesSimulado, tarifa } from './casaDemo.js'

// Dica de economia para cada aparelho da casa de demonstração (o primeiro nome que bater)
const DICAS = [
  ['Chuveiro', 'Banhos de 8 minutos e a chave na posição "verão" nos dias quentes cortam boa parte do gasto.'],
  ['Torneira', 'Use água fria para lavar a louça mais leve; a torneira elétrica gasta quase como um chuveiro.'],
  ['Ar-condicionado', 'Use o timer para desligar de madrugada e mantenha portas e janelas fechadas. Cada grau a mais no termostato economiza.'],
  ['Aquecedor', 'Aqueça só o cômodo em uso e com a porta fechada. Desligue ao sair.'],
  ['Geladeira', 'Não deixe a porta aberta e confira a borracha de vedação: uma folha de papel presa na porta não pode escorregar.'],
  ['Forno', 'Para pouca comida, a air fryer ou o micro-ondas gastam menos que o forno.'],
  ['Defumador', 'É um dos aparelhos de maior potência na cozinha: junte o preparo em menos sessões.'],
  ['Air fryer', 'Prepare mais de uma porção por vez para aproveitar o aquecimento.'],
  ['Cooktop', 'Tampe a panela: a água ferve mais rápido e a boca fica menos tempo ligada.'],
  ['TV', 'Desligue da tomada quem fica em espera a noite toda, ou use uma régua com botão.'],
  ['Videogame', 'Desative o modo de espera com atualização automática; ele consome a noite inteira.'],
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
  const kwhReferencia = kwhAnterior ? kwhAnterior.reduce((s, a) => s + a.kwh, 0) : mesSimulado('habitual').kwh
  return {
    kwh,
    custo: kwh * tarifa,
    ranking,
    porComodo,
    referencia: { custo: kwhReferencia * tarifa, rotulo: kwhAnterior ? 'o mês anterior' : 'um mês típico desta casa' },
    variacao: kwh / kwhReferencia - 1,
  }
}
