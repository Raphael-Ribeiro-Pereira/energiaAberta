import { expect, test } from 'vitest'
import { dicaDoAparelho, dicasDoMes, relatorioDemo } from './relatorio.js'
import { aparelhos, tarifa } from './casaDemo.js'

test('relatório soma os aparelhos, ordena quem mais pesa e compara com o mês anterior', () => {
  const doMes = [{ id: aparelhos[2].id, kwh: 30 }, { id: aparelhos[0].id, kwh: 10 }]
  const r = relatorioDemo(doMes, [{ id: aparelhos[2].id, kwh: 20 }])
  expect(r.kwh).toBe(40)
  expect(r.custo).toBeCloseTo(40 * tarifa)
  expect(r.ranking.map((a) => a.id)).toEqual([aparelhos[2].id, aparelhos[0].id])
  expect(r.porComodo.reduce((s, c) => s + c.custo, 0)).toBeCloseTo(r.custo)
  expect(r.variacao).toBeCloseTo(1)
  expect(r.referencia.rotulo).toBe('o mês anterior')
})

test('sem mês anterior, compara com um mês típico e toda dica tem texto', () => {
  expect(relatorioDemo([{ id: aparelhos[0].id, kwh: 1 }]).referencia.rotulo).toBe('um mês típico desta casa')
  for (const a of aparelhos) expect(dicaDoAparelho(a.nome).length).toBeGreaterThan(10)
})

test('dicas: sem dica para geladeira e freezer, alerta de geladeira com defeito e dica extra da luz LED', () => {
  const id = (nome) => aparelhos.find((a) => a.nome === nome).id
  const normal = dicasDoMes(relatorioDemo([{ id: id('Geladeira'), kwh: 36 }, { id: id('Freezer'), kwh: 32 }, { id: id('TV'), kwh: 20 }, { id: id('Luz LED'), kwh: 2 }]))
  expect(normal.map((d) => d.titulo).join()).not.toMatch(/Geladeira|Freezer/)
  expect(normal.at(-1).extra).toBe(true)
  const falha = dicasDoMes(relatorioDemo([{ id: id('Geladeira'), kwh: 108 }, { id: id('Freezer'), kwh: 32 }]))
  expect(falha[0].alerta).toBe(true)
})
