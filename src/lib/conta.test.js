import { expect, test } from 'vitest'
import { calcularConta } from './conta.js'

const taxas = [
  { id: 'iluminacaoPublica', valor: 15 },
  { id: 'bandeira', valor: 5 },
  { id: 'impostosOutros', valor: 2.5 },
]

test('soma energia e taxas', () => {
  expect(calcularConta({ kwh: 150, tarifaKwh: 1, taxas })).toEqual({
    energia: 150,
    taxas: { iluminacaoPublica: 15, bandeira: 5, impostosOutros: 2.5, total: 22.5 },
    total: 172.5,
  })
})

test('taxas zeradas: o total é só a energia', () => {
  const c = calcularConta({ kwh: 200, tarifaKwh: 0.9, taxas: taxas.map((t) => ({ ...t, valor: 0 })) })
  expect(c.taxas.total).toBe(0)
  expect(c.total).toBeCloseTo(180)
})

test('sem consumo ainda paga as taxas', () => {
  expect(calcularConta({ kwh: 0, tarifaKwh: 1, taxas }).total).toBe(22.5)
})
