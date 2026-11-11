// Teste rápido do simulador (roda com: npm run teste)
import assert from 'node:assert/strict'
import { aparelhos, calcular, perfilHora } from '../src/lib/simulador.js'
import { faixasHorarias } from '../src/lib/formato.js'

const quase = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-6, `${msg}: ${a} ≠ ${b}`)

for (const ap of aparelhos) quase(perfilHora(ap).reduce((s, v) => s + v, 0), 1, `perfil por hora de ${ap.id} soma 100%`)

const agora = new Date(2026, 10, 9, 15) // 9 de novembro de 2026, 15h
const d = calcular({ agora })
quase(d.porAparelho.reduce((s, a) => s + a.kwhMes, 0), d.kwhPrevisto, 'aparelhos somam o total')
quase(d.porComodo.reduce((s, c) => s + c.kwhMes, 0), d.kwhPrevisto, 'cômodos somam o total')
quase(d.porAparelho.reduce((s, a) => s + a.parte, 0), 1, 'partes da conta somam 100%')
assert.equal(calcular({ agora }).kwhPrevisto, d.kwhPrevisto, 'mesmo dia → mesmo resultado')
assert.ok(calcular({ agora, calor: true }).kwhPrevisto > d.kwhPrevisto, 'dia de calor aumenta a previsão')
assert.ok(d.kwhAteHoje < d.kwhPrevisto, 'até hoje < previsão do mês')
assert.equal(faixasHorarias([22, 23, 0, 1, 2]), 'das 22h às 3h')
assert.equal(faixasHorarias([6, 7, 19, 20, 21]), 'das 6h às 8h e das 19h às 22h')

console.log(`✔ simulador ok: ${Math.round(d.kwhPrevisto)} kWh previstos, ${(d.variacao * 100).toFixed(1)}% vs ${d.mesAnteriorNome}, status "${d.status}"`)
