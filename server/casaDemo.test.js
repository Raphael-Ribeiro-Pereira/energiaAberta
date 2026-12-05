import { beforeEach, expect, test } from 'vitest'
import { memoria, tratar } from './casaDemo.js'
import { aparelhos } from '../src/lib/casaDemo.js'

let banco, agora, chave, codigo
const celular = '1'.repeat(48)
const pedir = async (acao, credencial, dados = {}) => {
  const { status, corpo } = await tratar({ acao, ...credencial, ...dados }, banco, agora)
  return { status, ...corpo }
}
const id = nome => aparelhos.find(a => a.nome === nome).id
const kwh = (estado, i) => estado.aparelhos.find(a => a.id === i).kwh

beforeEach(async () => {
  banco = memoria()
  agora = Date.now()
  chave = (await pedir('criar')).chave
  codigo = (await pedir('convidar', { chave })).codigo
  await pedir('entrar', { codigo, celular })
})

test('geladeira e freezer começam ligados e não podem ser desligados', async () => {
  const inicio = await pedir('estado', { chave })
  const ligados = inicio.aparelhos.filter(a => a.ativo).map(a => aparelhos.find(x => x.id === a.id).nome)
  expect(ligados.sort()).toEqual(['Freezer', 'Geladeira'])
  expect((await pedir('alternar', { codigo, celular }, { id: id('Geladeira'), ligar: false })).status).toBe(400)
})

test('avanço de 1 hora, 1 semana e 1 mês soma só o que está ligado', async () => {
  const controle = { codigo, celular }
  const chuveiro = id('Chuveiro elétrico')
  await pedir('alternar', controle, { id: chuveiro, ligar: true })
  expect(kwh(await pedir('avancar', controle, { horas: 1 }), chuveiro)).toBeCloseTo(5.5)
  await pedir('alternar', controle, { id: chuveiro, ligar: false })
  expect((await pedir('avancar', controle, { horas: 24 })).status).toBe(400)
  const semana = await pedir('avancar', controle, { horas: 168 })
  expect(kwh(semana, chuveiro)).toBeCloseTo(5.5)
  expect(kwh(semana, id('Geladeira'))).toBeCloseTo(0.05 * 169)
  expect((await pedir('avancar', controle, { horas: 720 })).status).toBe(200)
})

test('o celular aparece conectado no computador e o QR é de um celular só', async () => {
  expect((await pedir('estado', { chave })).conectado).toBe(true)
  expect((await pedir('entrar', { codigo, celular: '2'.repeat(48) })).status).toBe(403)
  agora += 6000
  expect((await pedir('estado', { chave })).conectado).toBe(false)
})

test('QR novo derruba o antigo; QR vale 2 horas', async () => {
  const novo = await pedir('convidar', { chave })
  expect((await pedir('estado', { codigo, celular })).status).toBe(410)
  await pedir('entrar', { codigo: novo.codigo, celular })
  agora += 2 * 3600_000
  expect((await pedir('estado', { codigo: novo.codigo, celular })).status).toBe(410)
})

test('celular fecha o mês: o computador recebe o consumo e a conta seguinte começa do zero', async () => {
  const controle = { codigo, celular }
  const tv = id('TV')
  await pedir('alternar', controle, { id: tv, ligar: true })
  await pedir('avancar', controle, { horas: 1 })
  const fechado = await pedir('finalizar', controle)
  expect(fechado.fechamento.numero).toBe(1)
  expect(fechado.fechamento.aparelhos.find(a => a.id === tv).kwh).toBeCloseTo(0.1)
  const painel = await pedir('estado', { chave })
  expect(painel.fechamento.numero).toBe(1)
  expect(kwh(painel, tv)).toBeCloseTo(0)
  expect(painel.aparelhos.find(a => a.id === tv).ativo).toBe(true)
})

test('simular um mês normal e com a geladeira com defeito', async () => {
  const controle = { codigo, celular }
  const normal = await pedir('simular', controle, { modo: 'normal' })
  const gel = kwh(normal, id('Geladeira'))
  expect(gel).toBeCloseTo(0.05 * 24 * 30)
  const falha = await pedir('simular', controle, { modo: 'falha' })
  expect(kwh(falha, id('Geladeira')) - gel).toBeCloseTo(3 * 0.05 * 24 * 30)
  expect((await pedir('simular', controle, { modo: 'x' })).status).toBe(400)
})

test('banho de 20 min soma o chuveiro e o que já está ligado', async () => {
  const controle = { codigo, celular }
  const chuveiro = id('Chuveiro elétrico')
  const antes = kwh(await pedir('estado', controle), id('Geladeira'))
  const depois = await pedir('usar', controle, { id: chuveiro })
  expect(kwh(depois, chuveiro)).toBeCloseTo(5.5 / 3)
  expect(kwh(depois, id('Geladeira')) - antes).toBeCloseTo(0.05 / 3)
  expect(depois.aparelhos.find(a => a.id === chuveiro).ativo).toBe(false)
  expect((await pedir('usar', controle, { id: id('Luz LED') })).status).toBe(400)
})

test('pedido sem chave nem QR válido é recusado', async () => {
  expect((await pedir('estado', {})).status).toBe(400)
  expect((await pedir('estado', { chave: 'f'.repeat(48) })).status).toBe(410)
})
