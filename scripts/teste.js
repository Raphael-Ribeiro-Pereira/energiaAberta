// Teste rápido do simulador (roda com: npm run teste)
import assert from 'node:assert/strict'
import { aparelhos, calcular, perfilHora } from '../src/lib/simulador.js'
import { calcularConta, contaNaEmpresa, destinosDaConta, etapasDoCaminho, simularTarifaBranca } from '../src/lib/conta.js'
import ofertas from '../src/data/ofertas.json' with { type: 'json' }
import { faixasHorarias } from '../src/lib/formato.js'

const quase = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-6, `${msg}: ${a} ≠ ${b}`)

for (const ap of aparelhos) quase(perfilHora(ap).reduce((s, v) => s + v, 0), 1, `perfil por hora de ${ap.id} soma 100%`)

const agora = new Date(2026, 10, 9, 15) // 9 de novembro de 2026, 15h
const d = calcular({ agora })
quase(d.porAparelho.reduce((s, a) => s + a.kwhMes, 0), d.kwhPrevisto, 'aparelhos somam o total')
quase(d.porComodo.reduce((s, c) => s + c.kwhMes, 0), d.kwhPrevisto, 'cômodos somam o total')
quase(d.porAparelho.reduce((s, a) => s + a.parte, 0), 1, 'partes da conta somam 100%')
assert.equal(calcular({ agora }).kwhPrevisto, d.kwhPrevisto, 'mesmo dia → mesmo resultado')
const comCalor = calcular({ agora, calor: true })
assert.ok(comCalor.kwhPrevisto > d.kwhPrevisto, 'dia de calor aumenta a previsão')
assert.notEqual(comCalor.porAparelho[0].id, d.porAparelho[0].id, 'no dia de calor o ranking muda')
for (const ap of d.porAparelho) assert.equal(comCalor.porAparelho.find((a) => a.id === ap.id).cor, ap.cor, `a cor de ${ap.id} não muda com o ranking`)
assert.ok(d.kwhAteHoje < d.kwhPrevisto, 'até hoje < previsão do mês')
const etapas = etapasDoCaminho(d)
assert.equal(etapas.length, 4, 'o caminho da energia tem 4 etapas')
quase(etapas.reduce((s, e) => s + e.valor, 0), calcularConta(d).total, 'etapas do caminho somam o total da fatura')
quase(etapas.at(-1).acumulado, calcularConta(d).total, 'a "conta até aqui" termina no total da fatura')
quase(destinosDaConta(d).reduce((s, x) => s + x.valor, 0), calcularConta(d).total, 'os destinos do dinheiro somam o total da fatura')
assert.ok(simularTarifaBranca(100, 0.9).diferenca > 0 && simularTarifaBranca(100, 0.1).diferenca < 0, 'Tarifa Branca: muito uso na ponta encarece, pouco uso barateia')
const consumoConta = calcularConta(d).consumo
quase(contaNaEmpresa(consumoConta, ofertas.hoje), calcularConta(d).total, 'comparador: a conta "hoje" bate com a fatura')
assert.equal(contaNaEmpresa(0, { precoKwh: 1, taxaFixa: 10 }) > 10, true, 'sem consumo ainda paga taxa, bandeira e iluminação')
assert.equal(faixasHorarias([22, 23, 0, 1, 2]), 'das 22h às 3h')
assert.equal(faixasHorarias([6, 7, 19, 20, 21]), 'das 6h às 8h e das 19h às 22h')

console.log(`✔ simulador ok: ${Math.round(d.kwhPrevisto)} kWh previstos, ${(d.variacao * 100).toFixed(1)}% vs ${d.mesAnteriorNome}, status "${d.status}"`)
