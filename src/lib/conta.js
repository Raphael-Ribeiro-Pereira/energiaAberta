import { TARIFA } from './simulador.js'
import fatura from '../data/fatura.json' with { type: 'json' }

export function calcularConta(dados) {
  const consumo = Math.round(dados.kwhMesAnterior)
  const energia = consumo * TARIFA
  return { consumo, energia, total: energia + fatura.bandeira.valor + fatura.iluminacaoPublica }
}
