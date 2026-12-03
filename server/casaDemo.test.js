import { createServer } from 'node:http'
import { once } from 'node:events'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import casaDemoApi from './casaDemo.js'

let servidor, agora, chave, codigo
const celular = '1'.repeat(48)

async function pedir(acao, credencial, dados = {}) {
  const resposta = await fetch(`http://127.0.0.1:${servidor.address().port}/api/casa-demo`, {
    method: 'POST',
    body: JSON.stringify({ acao, ...credencial, ...dados }),
  })
  return { status: resposta.status, ...await resposta.json() }
}

beforeEach(async () => {
  casaDemoApi().configurePreviewServer({ middlewares: { use: tratar => { servidor = createServer(tratar) } } })
  servidor.listen(0, '127.0.0.1')
  await once(servidor, 'listening')
  agora = Date.now()
  vi.spyOn(Date, 'now').mockImplementation(() => agora)
  chave = (await pedir('criar')).chave
  codigo = (await pedir('convidar', { chave })).codigo
  await pedir('entrar', { codigo, celular })
})

afterEach(async () => {
  vi.restoreAllMocks()
  await new Promise(resolve => servidor.close(resolve))
})

test('celular e painel acumulam apenas os aparelhos ligados em cada avanço', async () => {
  const controle = { codigo, celular }
  for (const id of ['0-2','0-4']) await pedir('alternar', controle, { id, ligar: true })
  const valor = (estado, id) => estado.aparelhos.find(a => a.id === id).kwh
  await pedir('avancar', controle, { horas: 1 })
  expect(valor(await pedir('estado', { chave }), '0-2')).toBeCloseTo(0.9)
  await pedir('avancar', controle, { horas: 24 })
  await pedir('alternar', controle, { id: '0-4', ligar: false })
  const estado = await pedir('avancar', controle, { horas: 720 })
  expect(valor(estado, '0-4')).toBeCloseTo(0.025)
  expect(valor(estado, '0-2')).toBeCloseTo(670.5)
  expect(estado.aparelhos.filter(a => a.kwh > 0)).toHaveLength(2)
  agora += 30000
  const painel = await pedir('estado', { chave })
  expect(valor(painel, '0-2')).toBeCloseTo(670.95)
  expect(valor(painel, '0-4')).toBeCloseTo(0.025)
  expect(painel.conectado).toBe(false)
  expect((await pedir('estado', controle)).status).toBe(200)
  expect((await pedir('estado', { chave })).conectado).toBe(true)
  const zerado = await pedir('reiniciar', { chave })
  expect(zerado.aparelhos.every(a => !a.ativo && a.kwh === 0)).toBe(true)
})

test('convite reserva um celular, pode ser substituído e expira em minutos reais', async () => {
  expect((await pedir('entrar', { codigo, celular: '2'.repeat(48) })).status).toBe(403)
  const novo = await pedir('convidar', { chave })
  expect((await pedir('estado', { codigo, celular })).status).toBe(410)
  await pedir('entrar', { codigo: novo.codigo, celular })
  agora += 15 * 60000
  expect((await pedir('estado', { codigo: novo.codigo, celular })).status).toBe(410)
  expect((await pedir('estado', { chave })).status).toBe(200)
})

test('uma casa em uso permanece acessível quando as vagas acabam e quando as ociosas expiram', async () => {
  for (let i = 1; i < 200; i++) expect((await pedir('criar')).status).toBe(200)
  expect((await pedir('criar')).status).toBe(503)
  agora += 2 * 3600000
  expect((await pedir('estado', { chave })).status).toBe(200)
  agora += 2 * 3600000
  expect((await pedir('criar')).status).toBe(200)
  expect((await pedir('estado', { chave })).status).toBe(200)
})

test('celular fecha o mês: o painel recebe o consumo do mês e a conta seguinte começa do zero', async () => {
  const controle = { codigo, celular }
  expect((await pedir('finalizar', controle)).status).toBe(409)
  await pedir('alternar', controle, { id: '0-2', ligar: true })
  await pedir('avancar', controle, { horas: 24 })
  const fechado = await pedir('finalizar', controle)
  expect(fechado.fechamento.numero).toBe(1)
  expect(fechado.fechamento.aparelhos.find(a => a.id === '0-2').kwh).toBeCloseTo(21.6)
  const painel = await pedir('estado', { chave })
  expect(painel.fechamento.numero).toBe(1)
  const ar = painel.aparelhos.find(a => a.id === '0-2')
  expect(ar.ativo).toBe(true)
  expect(ar.kwh).toBeCloseTo(0)
})
