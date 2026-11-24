import { TARIFA } from './simulador.js'
import { brl, pct } from './formato.js'
import fatura from '../data/fatura.json' with { type: 'json' }
import rota from '../data/rota.json' with { type: 'json' }
import sensor from '../data/sensor.json' with { type: 'json' }

export function calcularConta(dados) {
  const consumo = Math.round(dados.kwhMesAnterior)
  const energia = consumo * TARIFA
  return { consumo, energia, total: energia + fatura.bandeira.valor + fatura.iluminacaoPublica }
}

// Conta do mês numa empresa (fictícia): energia (pela forma de cobrança dela) + bandeira + iluminação pública.
// perfil = parte do consumo na ponta (18h–21h) e na madrugada (0h–6h); só a cobrança por horário usa.
export const contaNaEmpresa = (consumo, empresa, perfil = { ponta: 0, madrugada: 0 }) =>
  energiaNaEmpresa(consumo, empresa, perfil) + fatura.bandeira.valor + fatura.iluminacaoPublica

function energiaNaEmpresa(consumo, { cobranca = { tipo: 'unico' }, precoKwh, taxaFixa = 0 }, { ponta, madrugada }) {
  if (cobranca.tipo === 'horario') {
    const normal = 1 - ponta - madrugada
    return consumo * (ponta * cobranca.ponta + madrugada * cobranca.madrugada + normal * cobranca.normal) + taxaFixa
  }
  if (cobranca.tipo === 'pacote') return cobranca.valor + Math.max(0, consumo - cobranca.franquiaKwh) * cobranca.excedente
  return consumo * precoKwh * (1 - (cobranca.desconto ?? 0)) + taxaFixa
}

// Parte do consumo de um dia típico na ponta (18h às 21h) e na madrugada (0h às 6h)
export function perfilDeHorario(dados) {
  const total = dados.diaTipico.reduce((s, h) => s + h.kwh, 0)
  const parte = (de, ate) => dados.diaTipico.filter((h) => h.hora >= de && h.hora <= ate).reduce((s, h) => s + h.kwh, 0) / total
  return { ponta: parte(18, 20), madrugada: parte(0, 5) }
}

// Níveis de instalação, do menor para o maior ("nenhum" = só o relógio da distribuidora)
export const NIVEIS = ['nenhum', ...sensor.niveis.map((n) => n.id)]
export const nomeDoNivel = (id) => sensor.niveis.find((n) => n.id === id)?.nome ?? 'Nenhuma'

const ECONOMIA_MINIMA = 0.05 // abaixo de 5% a troca não compensa o trabalho

// Relatório de troca: as contas dos últimos 3 meses na distribuidora e em cada empresa, com veredito e motivos.
// shortcut: usa o mesmo perfil de horário (dia típico) nos 3 meses; com o sensor real, usar o perfil de cada mês.
export function relatorioDeTroca(dados, { hoje, empresas }, meuNivel = 'nenhum') {
  const meses = dados.historico.slice(-3).map((m) => ({ ...m, kwh: Math.round(m.kwh) })) // kWh inteiro, como na fatura
  const perfil = perfilDeHorario(dados)
  const atual = meses.map((m) => contaNaEmpresa(m.kwh, hoje, perfil))
  const totalAtual = atual.reduce((a, b) => a + b, 0)

  const opcoes = empresas
    .map((e) => {
      const contas = meses.map((m) => contaNaEmpresa(m.kwh, e, perfil))
      const total = contas.reduce((a, b) => a + b, 0)
      const economia = totalAtual - total
      const parteEconomia = economia / totalAtual
      const mesesMaisCara = meses.filter((_, i) => contas[i] > atual[i]).map((m) => m.mes)
      const precisaNivel = NIVEIS.indexOf(e.nivel) > NIVEIS.indexOf(meuNivel)

      const motivos = [
        economia > 0
          ? `Em 3 meses você pagaria ${brl(economia)} a menos (${pct(parteEconomia)}), cerca de ${brl(economia * 4)} por ano.`
          : `Em 3 meses você pagaria ${brl(-economia)} a mais do que paga hoje.`,
      ]
      if (economia > 0 && parteEconomia < ECONOMIA_MINIMA) motivos.push(`A diferença é pequena: uns ${brl(economia / 3)} por mês.`)
      if (mesesMaisCara.length && economia > 0) motivos.push(`Em ${mesesMaisCara.join(' e ')} ela sairia mais cara que a sua conta de hoje.`)
      if (e.cobranca?.tipo === 'horario')
        motivos.push(`${pct(perfil.ponta)} do seu consumo é entre 18h e 21h, quando ela cobra mais caro. Tirar o banho desse horário mudaria a conta.`)
      if (e.cobranca?.tipo === 'pacote')
        motivos.push(
          `Você paga ${brl(e.cobranca.valor)} até ${e.cobranca.franquiaKwh} kWh, mesmo gastando menos. O que passar custa ${brl(e.cobranca.excedente)} por kWh.`,
        )
      if (e.condicao) motivos.push(e.condicao)
      if (precisaNivel)
        motivos.push(
          `Exige instalação nível ${nomeDoNivel(e.nivel)}. ${e.porqueNivel ?? ''} Você tem: ${meuNivel === 'nenhum' ? 'nenhum sensor' : `nível ${nomeDoNivel(meuNivel)}`}.`,
        )
      if (e.fidelidadeMeses) motivos.push(`Contrato de ${e.fidelidadeMeses} meses${e.multaSaida ? ', com multa para sair antes' : ''}.`)

      // "talvez": a economia existe, mas depende de algo além do preço (obra, aceitar cortes ou meses mais caros)
      const veredito =
        parteEconomia < ECONOMIA_MINIMA ? 'nao' : precisaNivel || e.condicao || mesesMaisCara.length ? 'talvez' : 'vale'
      return { ...e, contas, total, economia, parteEconomia, mesesMaisCara, precisaNivel, motivos, veredito }
    })
    .sort((a, b) => b.economia - a.economia)

  const recomendada = opcoes.find((o) => o.veredito === 'vale') ?? opcoes.find((o) => o.veredito === 'talvez') ?? null
  return { meses, atual, totalAtual, opcoes, recomendada }
}

// Para onde vai cada real da conta (valores de exemplo). A soma dá o total da fatura.
export function destinosDaConta(dados) {
  const { energia } = calcularConta(dados)
  const parte = Object.fromEntries(rota.dinheiro.map(({ id, pct }) => [id, (energia * pct) / 100]))
  const federal = parte.impostos * rota.dinheiro.find(({ id }) => id === 'impostos').fracaoFederal
  return [
    { id: 'geracao', nome: 'Energia (usinas)', valor: parte.geracao, icone: 'Factory', cor: 'var(--g4)' },
    { id: 'transmissao', nome: 'Transmissão', valor: parte.transmissao, icone: 'Cable', cor: 'var(--g3)' },
    { id: 'distribuicao', nome: 'Distribuidora', valor: parte.distribuicao, icone: 'UtilityPole', cor: 'var(--g2)' },
    { id: 'encargos', nome: 'Encargos do setor', valor: parte.encargos, icone: 'Landmark', cor: 'var(--g5)' },
    { id: 'federal', nome: 'Impostos federais (PIS/Cofins)', valor: federal, icone: 'Landmark', cor: 'var(--g1)' },
    { id: 'icms', nome: 'ICMS (estadual)', valor: parte.impostos - federal, icone: 'Coins', cor: 'var(--g1)' },
    { id: 'iluminacao', nome: 'Iluminação pública (prefeitura)', valor: fatura.iluminacaoPublica, icone: 'Lightbulb', cor: 'var(--g6)' },
    { id: 'bandeira', nome: `Bandeira ${fatura.bandeira.cor}`, valor: fatura.bandeira.valor, icone: 'Flag', cor: 'var(--g6)' },
  ]
}

// O que cada etapa do caminho da energia acrescenta à conta: geração, transmissão,
// distribuição e sua casa (encargos e tributos), com a "conta até aqui" (acumulado).
export function etapasDoCaminho(dados) {
  const d = Object.fromEntries(destinosDaConta(dados).map((x) => [x.id, x]))
  const item = (id, nome = d[id].nome) => ({ nome, valor: d[id].valor })
  const cobrancas = [
    [item('geracao', 'Produção da energia')],
    [item('transmissao', 'Transporte em alta tensão')],
    [item('distribuicao', 'Entrega pela rede local')],
    [item('encargos'), item('federal'), item('icms'), item('iluminacao'), item('bandeira')],
  ]
  let acumulado = 0
  return cobrancas.map((itens) => {
    const valor = itens.reduce((soma, i) => soma + i.valor, 0)
    acumulado += valor
    return { itens, valor, acumulado }
  })
}

// Simulação: quanto a mesma conta daria na Tarifa Branca (preços de exemplo, não reais)
export const TARIFA_BRANCA = { ponta: 1.8, fora: 0.85 } // R$ por kWh
export function simularTarifaBranca(consumo, parteNaPonta) {
  const branca = consumo * (parteNaPonta * TARIFA_BRANCA.ponta + (1 - parteNaPonta) * TARIFA_BRANCA.fora)
  return { branca, diferenca: branca - consumo * TARIFA }
}

// Parte do consumo de um dia típico que cai no horário de ponta (18h às 21h, exemplo)
export function parteNaPonta(dados) {
  const total = dados.diaTipico.reduce((s, h) => s + h.kwh, 0)
  return dados.diaTipico.filter((h) => h.hora >= 18 && h.hora <= 20).reduce((s, h) => s + h.kwh, 0) / total
}
