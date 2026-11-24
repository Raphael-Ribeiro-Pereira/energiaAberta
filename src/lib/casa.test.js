import { expect, test } from 'vitest'
import { conferirCasa, dadosDaCasa, kwhEstimado, lerConta, numero, resultado } from './casa.js'

const ap = (id, potencia, horas, extra = {}) => ({ id, nome: id, icone: 'Plug', comodo: 'sala', potencia, horas, dias: '30', fator: '', conferido: true, ...extra })
const casa = {
  conta: { mes: '2026-11', kwh: '200', total: '220', energia: '200', iluminacao: '15', bandeira: '5', outros: '', tarifa: '' },
  aparelhos: [ap('a', '1000', '2'), ap('b', '1000', '3,5', { conferido: false })],
  espera: '',
  leituras: [],
}

test('números no jeito brasileiro', () => {
  expect(['1.234,5', '1234.5', '5.500', '0,85', '0.850'].map(numero)).toEqual([1234.5, 1234.5, 5500, 0.85, 0.85])
  expect(numero('')).toBeNaN()
  expect(numero('-3')).toBeNaN()
})

test('conta: tarifa calculada, divergência acima de R$ 1 e erros', () => {
  expect(lerConta(casa.conta)).toMatchObject({ valida: true, tarifa: 1, diferenca: null, diferencaTarifa: null, conta: { total: 220 } })
  expect(lerConta({ ...casa.conta, total: '221' }).diferenca).toBe(null)
  expect(lerConta({ ...casa.conta, total: '222' }).diferenca).toBe(-2)
  expect(lerConta({ ...casa.conta, tarifa: '0,9' }).diferencaTarifa).toBeCloseTo(-20)
  expect(lerConta({ ...casa.conta, kwh: '0', bandeira: 'x' }).erros).toHaveProperty('bandeira')
})

test('estimativa, fator de ciclo e erro em %', () => {
  expect(kwhEstimado(ap('g', '150', '24', { fator: '0,5' }))).toBe(54)
  expect(kwhEstimado(ap('g', '150', '25'))).toBe(0)
  const r = resultado(casa)
  expect(r.estimado).toBe(165)
  expect(r.erro).toBeCloseTo(-17.5)
  expect(r.itens.map((i) => i.origem)).toEqual(['exemplo', 'estimado'])
})

test('leitura substitui a estimativa; leitura inválida é ignorada', () => {
  const leitura = { data: '2026-11-10', aparelho: 'a', kwh: '4,8', horas: '48' }
  const r = resultado({ ...casa, leituras: [leitura, { ...leitura, horas: '0' }] })
  expect(r.itens.find((i) => i.id === 'a')).toMatchObject({ origem: 'real', kwhMes: expect.closeTo(72) })
})

test('modo casa: partes e cômodos fecham com os aparelhos', () => {
  const d = dadosDaCasa({ ...casa, espera: '10' })
  expect(d.conta.total).toBe(220)
  expect(d.porComodo.reduce((s, c) => s + c.kwhMes, 0)).toBeCloseTo(d.kwhEstimado)
})

test('importação: ida e volta, e recusa o que não serve', () => {
  expect(conferirCasa(JSON.parse(JSON.stringify(casa)))).toEqual(casa)
  for (const ruim of [null, {}, [], { ...casa, aparelhos: 1 }, { ...casa, aparelhos: [ap('a', '1', '1'), ap('a', '1', '1')] }]) expect(conferirCasa(ruim)).toBe(null)
})
