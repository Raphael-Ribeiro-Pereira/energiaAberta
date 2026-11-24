// Teste rápido do simulador (roda com: npm run teste)
import assert from 'node:assert/strict'
import { aparelhos, calcular, perfilHora } from '../src/lib/simulador.js'
import { calcularConta, contaNaEmpresa, destinosDaConta, etapasDoCaminho, relatorioDeTroca, simularTarifaBranca } from '../src/lib/conta.js'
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

// Formas de cobrança das empresas fictícias
const extras = contaNaEmpresa(0, { precoKwh: 0 }) // bandeira + iluminação, iguais em todas
const empresa = (id) => ofertas.empresas.find((e) => e.id === id)
quase(contaNaEmpresa(100, empresa('orion')) - extras, 235, 'pacote: abaixo da franquia paga o pacote inteiro')
quase(contaNaEmpresa(300, empresa('orion')) - extras, 235 + 50 * 1.25, 'pacote: o que passa da franquia paga o excedente')
quase(contaNaEmpresa(100, empresa('vega'), { ponta: 1, madrugada: 0 }) - extras, 160, 'horário: tudo na ponta paga o preço da ponta')
quase(contaNaEmpresa(100, empresa('andromeda')) - extras, 100 * 0.95 * 0.82 + 9.9, 'desconto: aplica no kWh, a taxa fica inteira')

// Relatório de troca (3 meses)
const semSensor = relatorioDeTroca(d, ofertas, 'nenhum')
assert.equal(semSensor.meses.length, 3, 'o relatório usa 3 meses')
assert.ok(semSensor.opcoes.every((o, i, l) => i === 0 || l[i - 1].economia >= o.economia), 'empresas da maior para a menor economia')
assert.ok(semSensor.opcoes.every((o) => o.economia > 0 || o.veredito === 'nao'), 'quem fica mais cara nunca "vale a pena"')
assert.ok(semSensor.opcoes.every((o) => !o.precisaNivel || o.veredito !== 'vale'), 'quem exige instalação que a casa não tem nunca "vale a pena" direto')
assert.ok(relatorioDeTroca(d, ofertas, 'completo').opcoes.every((o) => !o.precisaNivel), 'com nível completo, nenhuma exige mais instalação')

// Roteiro de instalação: 3 níveis, cada um com o que faz, o que não faz, equipamentos e passos
const { default: sensor } = await import('../src/data/sensor.json', { with: { type: 'json' } })
assert.deepEqual(sensor.niveis.map((n) => n.id), ['simples', 'medio', 'completo'], 'níveis na ordem simples → médio → completo')
for (const n of sensor.niveis)
  for (const campo of ['faz', 'naoFaz', 'equipamentos', 'passos']) assert.ok(n[campo]?.length > 0, `nível ${n.id} tem "${campo}"`)

console.log(`✔ simulador ok: ${Math.round(d.kwhPrevisto)} kWh previstos, ${(d.variacao * 100).toFixed(1)}% vs ${d.mesAnteriorNome}, status "${d.status}"`)
