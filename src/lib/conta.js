import { brl, pct } from './formato.js'
import fatura from '../data/fatura.json' with { type: 'json' }
import rota from '../data/rota.json' with { type: 'json' }
import sensor from '../data/sensor.json' with { type: 'json' }

// ÚNICA fonte do valor da conta: toda tela que mostra R$ de conta passa por aqui.
// taxas: lista de { id, valor }, com id iluminacaoPublica, bandeira ou impostosOutros.
export function calcularConta({ kwh, tarifaKwh, taxas = [] }) {
  const soma = (id) => taxas.filter((t) => t.id === id).reduce((s, t) => s + t.valor, 0)
  const partes = { iluminacaoPublica: soma('iluminacaoPublica'), bandeira: soma('bandeira'), impostosOutros: soma('impostosOutros') }
  const energia = kwh * tarifaKwh
  const total = partes.iluminacaoPublica + partes.bandeira + partes.impostosOutros
  return { energia, taxas: { ...partes, total }, total: energia + total }
}

// Só a energia do mês numa empresa (fictícia), pela forma de cobrança dela. Hipótese: as taxas não mudam na troca.
// perfil = parte do consumo na ponta (18h às 21h) e na madrugada (0h às 6h); só a cobrança por horário usa.
export function energiaNaEmpresa(consumo, { cobranca = { tipo: 'unico' }, precoKwh, taxaFixa = 0 }, { ponta, madrugada } = { ponta: 0, madrugada: 0 }) {
  if (cobranca.tipo === 'horario') {
    const normal = 1 - ponta - madrugada
    return consumo * (ponta * cobranca.ponta + madrugada * cobranca.madrugada + normal * cobranca.normal) + taxaFixa
  }
  if (cobranca.tipo === 'pacote') return cobranca.valor + Math.max(0, consumo - cobranca.franquiaKwh) * cobranca.excedente
  return consumo * precoKwh * (1 - (cobranca.desconto ?? 0)) + taxaFixa
}

// Parte do consumo de um dia típico entre duas horas (inclusive)
function parteDoDia(dados, de, ate) {
  const total = dados.diaTipico.reduce((s, h) => s + h.kwh, 0)
  return dados.diaTipico.filter((h) => h.hora >= de && h.hora <= ate).reduce((s, h) => s + h.kwh, 0) / total
}
export const parteNaPonta = (dados) => parteDoDia(dados, 18, 20) // horário de ponta de exemplo: 18h às 21h
export const perfilDeHorario = (dados) => ({ ponta: parteNaPonta(dados), madrugada: parteDoDia(dados, 0, 5) })

// Níveis de instalação, do menor para o maior ("nenhum" = só o relógio da distribuidora)
export const NIVEIS = ['nenhum', ...sensor.niveis.map((n) => n.id)]
export const nomeDoNivel = (id) => sensor.niveis.find((n) => n.id === id)?.nome ?? 'Nenhuma'

const ECONOMIA_MINIMA = 0.05 // abaixo de 5% a troca não compensa o trabalho

// Relatório de troca: a parte de energia dos últimos 3 meses na distribuidora e em cada empresa, com veredito e motivos.
// shortcut: usa o mesmo perfil de horário (dia típico) nos 3 meses; com o sensor real, usar o perfil de cada mês.
export function relatorioDeTroca(dados, { empresas }, meuNivel = 'nenhum') {
  const meses = dados.historico.slice(-3).map((m) => ({ ...m, kwh: Math.round(m.kwh) })) // kWh inteiro, como na fatura
  const perfil = perfilDeHorario(dados)
  const atual = meses.map((m) => calcularConta({ kwh: m.kwh, tarifaKwh: dados.tarifa }).energia)
  const totalAtual = atual.reduce((a, b) => a + b, 0)

  const opcoes = empresas
    .map((e) => {
      const contas = meses.map((m) => energiaNaEmpresa(m.kwh, e, perfil))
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
      if (mesesMaisCara.length && economia > 0) motivos.push(`Em ${mesesMaisCara.join(' e ')} ela sairia mais cara que a sua energia de hoje.`)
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
  const { energia, taxas } = dados.contaAnterior
  if (dados.casa) return [
    { id: 'energia', nome: 'Energia informada', valor: energia, icone: 'Zap', cor: 'var(--g4)' },
    { id: 'iluminacao', nome: 'Iluminação pública', valor: taxas.iluminacaoPublica, icone: 'Lightbulb', cor: 'var(--g6)' },
    { id: 'bandeira', nome: 'Bandeira tarifária', valor: taxas.bandeira, icone: 'Flag', cor: 'var(--g6)' },
    { id: 'outros', nome: 'Outras cobranças informadas', valor: taxas.impostosOutros, icone: 'Coins', cor: 'var(--g6)' },
  ].filter(x => x.valor > 0)
  const parte = Object.fromEntries(rota.dinheiro.map(({ id, pct }) => [id, (energia * pct) / 100]))
  const federal = parte.impostos * rota.dinheiro.find(({ id }) => id === 'impostos').fracaoFederal
  return [
    { id: 'geracao', nome: 'Energia (usinas)', valor: parte.geracao, icone: 'Factory', cor: 'var(--g4)' },
    { id: 'transmissao', nome: 'Transmissão', valor: parte.transmissao, icone: 'Cable', cor: 'var(--g3)' },
    { id: 'distribuicao', nome: 'Distribuidora', valor: parte.distribuicao, icone: 'UtilityPole', cor: 'var(--g2)' },
    { id: 'encargos', nome: 'Encargos do setor', valor: parte.encargos, icone: 'Landmark', cor: 'var(--g5)' },
    { id: 'federal', nome: 'Impostos federais (PIS/Cofins)', valor: federal, icone: 'Landmark', cor: 'var(--g1)' },
    { id: 'icms', nome: 'ICMS (estadual)', valor: parte.impostos - federal, icone: 'Coins', cor: 'var(--g1)' },
    { id: 'iluminacao', nome: 'Iluminação pública (prefeitura)', valor: taxas.iluminacaoPublica, icone: 'Lightbulb', cor: 'var(--g6)' },
    { id: 'bandeira', nome: dados.casa ? 'Bandeira tarifária' : `Bandeira ${fatura.bandeira.cor}`, valor: taxas.bandeira, icone: 'Flag', cor: 'var(--g6)' },
    { id: 'outros', nome: 'Outras taxas', valor: taxas.impostosOutros, icone: 'Coins', cor: 'var(--g6)' },
  ].filter((x) => x.valor > 0)
}

// O que cada etapa do caminho da energia acrescenta à conta: geração, transmissão,
// distribuição e sua casa (encargos e tributos), com a "conta até aqui" (acumulado).
export function etapasDoCaminho(dados) {
  const d = Object.fromEntries(destinosDaConta(dados).map((x) => [x.id, x]))
  const item = (id, nome = d[id].nome) => ({ nome, valor: d[id].valor })
  const existentes = (...ids) => ids.filter((id) => d[id]).map((id) => item(id))
  const cobrancas = [
    [item('geracao', 'Produção da energia')],
    [item('transmissao', 'Transporte em alta tensão')],
    [item('distribuicao', 'Entrega pela rede local')],
    existentes('encargos', 'federal', 'icms', 'iluminacao', 'bandeira', 'outros'),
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
export function simularTarifaBranca(consumo, parteNaPonta, tarifaKwh) {
  const branca = consumo * (parteNaPonta * TARIFA_BRANCA.ponta + (1 - parteNaPonta) * TARIFA_BRANCA.fora)
  return { branca, diferenca: branca - consumo * tarifaKwh }
}

