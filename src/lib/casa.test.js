import { expect, test } from 'vitest'
import { classificarLeituras, conferirCasa, dadosDaCasa, kwhEstimado, lerConta, numero, resultado } from './casa.js'

const ap = (id, potencia, horas, extra = {}) => ({ id, nome: id, icone: 'Plug', comodo: 'sala', potencia, horas, dias: '30', fator: '', conferido: true, ...extra })
const casa = {
  conta: { mes: '2026-11', kwh: '200', total: '220', energia: '200', iluminacao: '15', bandeira: '5', outros: '', tarifa: '' },
  aparelhos: [ap('a', '1000', '2'), ap('b', '1000', '3,5', { conferido: false })],
  espera: '',
  leituras: [],
}

test('intervalos sobrepostos são explicados e ignorados, intervalos adjacentes contam', () => {
  const l = { aparelho: 'a', data: '2026-11-12', inicio: '08:00', kwh: '2', horas: '2' }
  const amostra = { ...casa, leituras: [l, {...l, inicio: '09:00'}, {...l, inicio: '10:00', kwh: '4'}, {...l, data: '2026-11-30', inicio: '23:00'}] }
  expect(classificarLeituras(amostra)).toEqual([null, expect.stringContaining('coincide'), null, expect.stringContaining('ultrapassa')])
  expect(resultado(conferirCasa(amostra)).itens.find(ap => ap.id === 'a').kwhMes).toBe(1080)
})

test('números no jeito brasileiro', () => {
  expect(['1.234,5', '1234.5', '5.500', '0,85', '0.850'].map(numero)).toEqual([1234.5, 1234.5, 5500, 0.85, 0.85])
  expect(numero('')).toBeNaN()
  expect(numero('-3')).toBeNaN()
})

test('conta: tarifa calculada, divergência em centavos e erros', () => {
  expect(lerConta(casa.conta)).toMatchObject({ valida: true, tarifa: 1, diferenca: null, diferencaTarifa: null, conta: { total: 220 } })
  expect(lerConta({ ...casa.conta, total: '220,01' }).diferenca).toBeCloseTo(-0.01)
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
  expect(r.itens.find((i) => i.id === 'a')).toMatchObject({ origem: 'projetado', kwhMes: expect.closeTo(72) })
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
test('fatura pessoal de 200 kWh e R$ 220 tem explicação para cada parcela exibida', async () => {
  const { destinosDaConta } = await import('./conta.js')
  const { default: fatura } = await import('../data/fatura.json')
  const d = dadosDaCasa({ ...casa, conta: { ...casa.conta, energia: '220', iluminacao: '', bandeira: '' } })
  expect(d.conta.total).toBe(220)
  const parcelas = destinosDaConta(d)
  expect(parcelas.map(p => p.id)).toContain('energia')
  for (const parcela of parcelas) {
    expect(fatura.termos[parcela.id]?.titulo).toBeTruthy()
    expect(fatura.termos[parcela.id]?.texto).toBeTruthy()
  }
})

test('auditoria: números extremos, centavos, datas, limites de importação e dias do mês', async () => {
  const { leituraValida } = await import('./casa.js')
  for (const valor of ['1.00,50', '1.2,3', '9'.repeat(400)]) expect(numero(valor)).toBeNaN()
  expect(lerConta({ ...casa.conta, total: '220,004' }).valida).toBe(false)
  expect(leituraValida({ data: '2026-02-30', kwh: '1', horas: '1' })).toBe(false)
  expect(conferirCasa({ ...casa, aparelhos: Array(201).fill(casa.aparelhos[0]) })).toBeNull()
  const teste = { ...casa, aparelhos: [ap('a','1000','1',{ dias: '31', comodo: 'todos' })] }
  expect(resultado(teste).estimado).toBe(30)
  for (const [mes, dias] of [['2027-02', 28], ['2028-02', 29]]) {
    expect(resultado({...teste, conta: {...teste.conta, mes}}).estimado).toBe(dias)
  }
  const d = dadosDaCasa(teste)
  expect(d.porComodo.find(c => c.id === 'todos').kwhMes).toBe(30)
  expect(d.porComodo.filter(c => c.id !== 'todos').every(c => c.semDados)).toBe(true)
  const l = { aparelho: 'a', data: '2026-11-12', kwh: '8', horas: '24' }
  const outra = { ...l, kwh: '2' }
  expect(resultado({...teste, leituras:[l, outra, l]}).estimado).toBe(150)
})
