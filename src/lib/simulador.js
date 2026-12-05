// Simulador de consumo da casa de exemplo.
// Gera dados FICTÍCIOS, mas coerentes, a partir de src/data/casa.json.
// É determinístico: o mesmo dia sempre dá o mesmo número, então os gráficos
// ficam iguais em todas as apresentações.
import casa from '../data/casa.json' with { type: 'json' }
import fatura from '../data/fatura.json' with { type: 'json' }
import { calcularConta } from './conta.js'

const TARIFA = casa.tarifaExemplo // R$ por kWh. EXEMPLO, não é tarifa real.
export const aparelhos = casa.aparelhos
export const comodos = casa.comodos

// Bandeiras tarifárias: quanto a mais por kWh (valores de exemplo)
const BANDEIRAS = { verde: 0, amarela: 0.0188, vermelha: 0.0446 }
const BANDEIRA_DO_MES = ['verde', 'verde', 'verde', 'verde', 'verde', 'amarela', 'vermelha', 'vermelha', 'vermelha', 'amarela', 'verde', 'verde']
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
export const nomeMes = (data) => MESES[data.getMonth()]

// Cada aparelho tem sempre a mesma cor, mesmo quando o ranking muda (ex.: no dia de calor).
// Só os 4 primeiros de casa.json têm cor própria; os demais ficam cinza e viram "Outros" nos gráficos.
export const CORES = ['var(--g1)', 'var(--g2)', 'var(--g3)', 'var(--g4)']
export const COR_OUTROS = 'var(--g6)'

const emReais = (kwh) => calcularConta({ kwh, tarifaKwh: TARIFA }).energia
// O medidor lê kWh inteiros, então a conta também
const contaDoMes = (kwh) => calcularConta({ kwh: Math.round(kwh), tarifaKwh: TARIFA, taxas: fatura.taxas })

const soma = (lista) => lista.reduce((a, b) => a + b, 0)

// "Sorteio" fixo entre 0 e 1: a mesma entrada sempre dá o mesmo resultado
function sorteioFixo(n) {
  const x = Math.sin(n * 12.9898) * 43758.5453
  return x - Math.floor(x)
}

// Quanto um aparelho gasta (kWh) em um dia
export function kwhDia(ap, data, calor = false) {
  const base = (ap.potenciaW / 1000) * ap.horasDia // potência (kW) × horas de uso
  const fimDeSemana = data.getDay() === 0 || data.getDay() === 6 ? (ap.fimDeSemana ?? 1) : 1
  const estacao = ap.sazonal?.[data.getMonth()] ?? 1 // ex.: mais ar-condicionado no verão
  const chave = data.getFullYear() * 500 + data.getMonth() * 40 + data.getDate()
  const variacao = 0.85 + 0.3 * sorteioFixo(chave * 7 + ap.semente) // varia ±15% de um dia pro outro
  return base * fimDeSemana * estacao * variacao * (calor ? (ap.calor ?? 1) : 1)
}

// Como o gasto de um aparelho se espalha pelas 24 horas do dia (frações que somam 1)
export function perfilHora(ap) {
  const horas = Array.from({ length: 24 }, (_, h) => {
    if (ap.horarios !== 'sempre') return 0
    // ligado o tempo todo; a geladeira trabalha um pouco mais à tarde, quando esquenta
    return ap.id === 'geladeira' ? 1 + 0.3 * Math.sin(((h - 9) / 24) * 2 * Math.PI) : 1
  })
  if (ap.horarios !== 'sempre') ap.horarios.forEach((h) => (horas[h] += 1))
  const total = soma(horas)
  return horas.map((v) => v / total)
}

export const ligadoAgora = (ap, hora) => ap.horarios === 'sempre' || ap.horarios.includes(hora)

// Um dia da casa: quanto cada aparelho gastou e o total
function dia(data, calor, ajuste = 1) {
  const porAparelho = {}
  for (const ap of aparelhos) porAparelho[ap.id] = kwhDia(ap, data, calor) * ajuste
  return { data, total: soma(Object.values(porAparelho)), porAparelho }
}

// Ritmo da semana (dom a sáb): fim de semana mais alto e um dia fora de casa (quarta)
const RITMO = [1.3, 0.95, 0.9, 0.45, 0.95, 1.05, 1.35]

// Todos os dias de um mês (o Date ajusta sozinho meses fora de 0 a 11, ex.: mês -1 = dezembro do ano anterior)
function diasDoMes(ano, mes, calorDesde = null, ajuste = 1) {
  const quantidade = new Date(ano, mes + 1, 0).getDate()
  const datas = Array.from({ length: quantidade }, (_, i) => new Date(ano, mes, i + 1))
  // o ritmo muda só a distribuição entre os dias: o total do mês fica igual
  const base = datas.map((data) => dia(data, false).total)
  const nivelar = soma(base) / soma(base.map((kwh, i) => kwh * RITMO[datas[i].getDay()]))
  return datas.map((data) => dia(data, calorDesde !== null && data >= calorDesde, ajuste * nivelar * RITMO[data.getDay()]))
}

// Calcula tudo o que as telas mostram
export function calcular({ calor = false, agora = new Date() } = {}) {
  const ano = agora.getFullYear()
  const mes = agora.getMonth()
  const diaHoje = agora.getDate()
  const horaAgora = agora.getHours()
  // "Dia de calor" simulado: vale de anteontem em diante (inclui a previsão do resto do mês)
  const calorDesde = calor ? new Date(ano, mes, diaHoje - 2) : null

  // Mês atual: dias que já passaram + previsão dos que faltam
  const doMes = diasDoMes(ano, mes, calorDesde)
  const diasNoMes = doMes.length
  const kwhAteHoje = soma(doMes.slice(0, diaHoje).map((d) => d.total))
  const kwhPrevisto = soma(doMes.map((d) => d.total))

  // Mês anterior (fictício: um pouco mais ameno que este)
  const doMesAnterior = diasDoMes(ano, mes - 1, null, casa.ajusteMesAnterior)
  const kwhMesAnterior = soma(doMesAnterior.map((d) => d.total))
  const conta = contaDoMes(kwhPrevisto)
  const contaAnterior = contaDoMes(kwhMesAnterior)
  const variacao = conta.total / contaAnterior.total - 1 // total com total

  // Últimos 30 dias, para os gráficos
  const ultimos30 = [...doMesAnterior, ...doMes.slice(0, diaHoje)].slice(-30)

  // Por aparelho (previsão do mês), na ordem de casa.json
  const todos = aparelhos.map((ap, i) => {
    const kwhMes = soma(doMes.map((d) => d.porAparelho[ap.id]))
    const kwhAnterior = soma(doMesAnterior.map((d) => d.porAparelho[ap.id]))
    return {
      ...ap,
      cor: CORES[i] ?? COR_OUTROS,
      kwhMes,
      kwhAnterior,
      reaisAnterior: emReais(kwhAnterior),
      reais: emReais(kwhMes),
      parte: kwhMes / kwhPrevisto,
      variacao: kwhMes / kwhAnterior - 1,
      kwhDiaMedio: kwhMes / diasNoMes,
      ligado: ligadoAgora(ap, horaAgora),
      serie: ultimos30.map((d) => ({ dia: `${d.data.getDate()}/${d.data.getMonth() + 1}`, kwh: d.porAparelho[ap.id] })),
    }
  })
  // ...e do que mais gasta para o que menos gasta
  const porAparelho = [...todos].sort((a, b) => b.kwhMes - a.kwhMes)

  // Por cômodo (a iluminação da casa toda é dividida entre os cômodos)
  const porComodo = comodos.map((c) => {
    const itens = porAparelho
      .filter((ap) => ap.comodo === c.id || ap.comodo === 'todos')
      .map((ap) =>
        ap.comodo === 'todos'
          ? { ...ap, nome: ap.nomeNoComodo ?? ap.nome, kwhMes: ap.kwhMes / comodos.length, reais: emReais(ap.kwhMes / comodos.length) }
          : ap,
      )
    const kwhMes = soma(itens.map((ap) => ap.kwhMes))
    return {
      ...c,
      itens,
      kwhMes,
      reais: emReais(kwhMes),
      reaisAnterior: emReais(soma(itens.map((ap) => (ap.comodo === 'todos' ? ap.kwhAnterior / comodos.length : ap.kwhAnterior)))),
      parte: kwhMes / kwhPrevisto,
      ligado: itens.some((ap) => ap.ligado && ap.comodo === c.id && !ap.standby),
    }
  })

  // Mapa de calor: média de kWh por dia da semana × hora (últimas 4 semanas)
  const perfis = Object.fromEntries(aparelhos.map((ap) => [ap.id, perfilHora(ap)]))
  const mapaCalor = Array.from({ length: 7 }, () => Array(24).fill(0))
  ultimos30.slice(-28).forEach((d) => {
    const ds = d.data.getDay()
    for (const ap of aparelhos) perfis[ap.id].forEach((f, h) => (mapaCalor[ds][h] += (d.porAparelho[ap.id] * f) / 4))
  })
  const diaTipico = Array.from({ length: 24 }, (_, h) => ({ hora: h, kwh: soma(mapaCalor.map((linha) => linha[h])) / 7 }))
  const pico = diaTipico.reduce((a, b) => (b.kwh > a.kwh ? b : a))

  // Consumo fantasma: o que fica ligado 24 h em espera
  const fantasma = porAparelho.filter((ap) => ap.standby)

  // Acumulado do mês atual × mês anterior (para o gráfico de comparação)
  let acumulado = 0
  let acumuladoAnterior = 0
  const comparativo = Array.from({ length: Math.max(diasNoMes, doMesAnterior.length) }, (_, i) => {
    const ponto = { dia: i + 1 }
    if (i < diasNoMes) {
      acumulado += doMes[i].total
      if (i < diaHoje) ponto.atual = acumulado
      if (i >= diaHoje - 1) ponto.previsao = acumulado
    }
    if (i < doMesAnterior.length) {
      acumuladoAnterior += doMesAnterior[i].total
      ponto.anterior = acumuladoAnterior
    }
    return ponto
  })

  // Histórico de 6 meses para a conta (fatura) fictícia
  const historico = Array.from({ length: 6 }, (_, i) => {
    const m = mes - 6 + i
    return {
      mes: nomeMes(new Date(ano, m, 1)).slice(0, 3),
      kwh: soma(diasDoMes(ano, m, null, casa.ajusteMesAnterior).map((d) => d.total)),
    }
  })

  // Ano inteiro (12 meses até este): consumo, tarifa e conta. Tudo fictício.
  // Tarifa: reajuste anual de 6% em julho + bandeira do mês (seca de junho a outubro deixa a energia mais cara).
  // Este mês e o anterior ficam na bandeira verde para bater com a conta mostrada no Início e na Conta.
  const ano12 = Array.from({ length: 12 }, (_, i) => {
    const data = new Date(ano, mes - 11 + i, 1)
    const ultimoReajuste = new Date(mes >= 6 ? ano : ano - 1, 6, 1)
    const bandeira = i >= 10 ? 'verde' : BANDEIRA_DO_MES[data.getMonth()]
    const tarifa = (data >= ultimoReajuste ? TARIFA : TARIFA / 1.06) + BANDEIRAS[bandeira]
    const kwhDoMes = i === 11 ? kwhPrevisto : i === 10 ? kwhMesAnterior : soma(diasDoMes(data.getFullYear(), data.getMonth(), null, casa.ajusteMesAnterior).map((d) => d.total))
    const total = calcularConta({ kwh: Math.round(kwhDoMes), tarifaKwh: tarifa, taxas: fatura.taxas }).total
    return { mes: nomeMes(data), kwh: kwhDoMes, tarifa, bandeira, conta: total, previsao: i === 11 }
  })

  return {
    ano: ano12,
    agora,
    diaHoje,
    diasNoMes,
    horaAgora,
    mesNome: nomeMes(agora) + ' de ' + ano,
    mesAnteriorNome: nomeMes(new Date(ano, mes - 1, 1)) + ' de ' + new Date(ano, mes - 1, 1).getFullYear(),
    kwhAteHoje,
    reaisAteHoje: emReais(kwhAteHoje),
    kwhPrevisto,
    kwhMesAnterior,
    variacao,
    tarifa: TARIFA,
    taxas: fatura.taxas,
    emReais,
    conta,
    contaAnterior,
    mediaDiaria: kwhAteHoje / diaHoje,
    ultimos30,
    semana: ultimos30.slice(-7),
    porAparelho,
    principais: todos.slice(0, CORES.length), // os aparelhos com cor própria, sempre na mesma ordem
    porComodo,
    mapaCalor,
    diaTipico,
    pico,
    fantasmaW: soma(fantasma.map((ap) => ap.potenciaW)),
    fantasmaReais: soma(fantasma.map((ap) => ap.reais)),
    comparativo,
    historico,
  }
}
