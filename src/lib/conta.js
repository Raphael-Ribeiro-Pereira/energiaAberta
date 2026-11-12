import { TARIFA } from './simulador.js'
import fatura from '../data/fatura.json' with { type: 'json' }
import rota from '../data/rota.json' with { type: 'json' }

export function calcularConta(dados) {
  const consumo = Math.round(dados.kwhMesAnterior)
  const energia = consumo * TARIFA
  return { consumo, energia, total: energia + fatura.bandeira.valor + fatura.iluminacaoPublica }
}

// Conta do mês numa empresa (fictícia): energia + taxa fixa da empresa + bandeira + iluminação pública
export const contaNaEmpresa = (consumo, { precoKwh, taxaFixa }) =>
  consumo * precoKwh + taxaFixa + fatura.bandeira.valor + fatura.iluminacaoPublica

// Para onde vai cada real da conta (valores de exemplo). A soma dá o total da fatura.
export function destinosDaConta(dados) {
  const { energia } = calcularConta(dados)
  const parte = Object.fromEntries(rota.dinheiro.map(({ id, pct }) => [id, (energia * pct) / 100]))
  const federal = parte.impostos * rota.dinheiro.find(({ id }) => id === 'impostos').fracaoFederal
  return [
    { id: 'geracao', nome: 'Energia (usinas)', valor: parte.geracao, icone: 'Factory', cor: 'var(--g4)' },
    { id: 'transmissao', nome: 'Transmissão', valor: parte.transmissao, icone: 'Cable', cor: 'var(--g3)' },
    { id: 'distribuicao', nome: 'Distribuidora', valor: parte.distribuicao, icone: 'UtilityPole', cor: 'var(--g2)' },
    { id: 'encargos', nome: 'Encargos do setor', valor: parte.encargos, icone: 'Landmark', cor: 'var(--g5)' },
    { id: 'federal', nome: 'Impostos federais (PIS/Cofins)', valor: federal, icone: 'Landmark', cor: 'var(--g1)' },
    { id: 'icms', nome: 'ICMS (estadual)', valor: parte.impostos - federal, icone: 'Coins', cor: 'var(--g1)' },
    { id: 'iluminacao', nome: 'Iluminação pública (prefeitura)', valor: fatura.iluminacaoPublica, icone: 'Lightbulb', cor: 'var(--g6)' },
    { id: 'bandeira', nome: `Bandeira ${fatura.bandeira.cor}`, valor: fatura.bandeira.valor, icone: 'Flag', cor: 'var(--g6)' },
  ]
}

// O que cada etapa do caminho da energia acrescenta à conta: geração, transmissão,
// distribuição e sua casa (encargos e tributos), com a "conta até aqui" (acumulado).
export function etapasDoCaminho(dados) {
  const d = Object.fromEntries(destinosDaConta(dados).map((x) => [x.id, x]))
  const item = (id, nome = d[id].nome) => ({ nome, valor: d[id].valor })
  const cobrancas = [
    [item('geracao', 'Produção da energia')],
    [item('transmissao', 'Transporte em alta tensão')],
    [item('distribuicao', 'Entrega pela rede local')],
    [item('encargos'), item('federal'), item('icms'), item('iluminacao'), item('bandeira')],
  ]
  let acumulado = 0
  return cobrancas.map((itens) => {
    const valor = itens.reduce((soma, i) => soma + i.valor, 0)
    acumulado += valor
    return { itens, valor, acumulado }
  })
}

// Simulação: quanto a mesma conta daria na Tarifa Branca (preços de exemplo, não reais)
export const TARIFA_BRANCA = { ponta: 1.8, fora: 0.85 } // R$ por kWh
export function simularTarifaBranca(consumo, parteNaPonta) {
  const branca = consumo * (parteNaPonta * TARIFA_BRANCA.ponta + (1 - parteNaPonta) * TARIFA_BRANCA.fora)
  return { branca, diferenca: branca - consumo * TARIFA }
}

// Parte do consumo de um dia típico que cai no horário de ponta (18h às 21h, exemplo)
export function parteNaPonta(dados) {
  const total = dados.diaTipico.reduce((s, h) => s + h.kwh, 0)
  return dados.diaTipico.filter((h) => h.hora >= 18 && h.hora <= 20).reduce((s, h) => s + h.kwh, 0) / total
}
