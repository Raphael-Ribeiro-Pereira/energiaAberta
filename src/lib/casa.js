// "Minha casa": contas com os dados que a pessoa digitou. Nada aqui sai do aparelho.
import exemplo from '../data/casa.json' with { type: 'json' }
import { calcularConta } from './conta.js'
import { COR_OUTROS, CORES, nomeMes } from './simulador.js'

export const CASA_VAZIA = {
  conta: { mes: '', kwh: '', total: '', energia: '', iluminacao: '', bandeira: '', outros: '', tarifa: '' },
  aparelhos: [],
  espera: '',
  leituras: [],
}
export const COMODOS = [...exemplo.comodos.map(({ id, nome }) => ({ id, nome })), { id: 'todos', nome: 'Casa toda' }]

// Valores típicos de exemplo, a conferir na etiqueta
const a = (nome, icone, comodo, potencia, horas, dias = '30') => ({ nome, icone, comodo, potencia, horas, dias })
export const ATALHOS = [
  a('Chuveiro elétrico', 'ShowerHead', 'banheiro', '5500', '0,5'),
  a('Ar-condicionado', 'AirVent', 'quarto', '1200', '4'),
  a('Geladeira', 'Refrigerator', 'cozinha', '150', '24'),
  a('TV', 'Tv', 'sala', '110', '5'),
  a('Máquina de lavar', 'WashingMachine', 'servico', '600', '1', '12'),
  a('Micro-ondas', 'Microwave', 'cozinha', '1300', '0,25'),
  a('Iluminação', 'Lightbulb', 'todos', '80', '5'),
]

// "1.234,5", "1234.5" e "5.500" (milhar) viram número; vazio ou texto vira NaN
export function numero(texto) {
  const t = String(texto ?? '').trim()
  const agrupado = /^[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(t)
  if (!agrupado && !/^\d+([.,]\d+)?$/.test(t)) return NaN
  const n = Number((agrupado ? t.replace(/\./g, '') : t).replace(',', '.'))
  return Number.isFinite(n) && n <= Number.MAX_SAFE_INTEGER ? n : NaN
}
const ouZero = (texto) => (String(texto ?? '').trim() === '' ? 0 : numero(texto))

// A conta digitada: erros impedem o uso; "diferenca" só pede conferência
export function lerConta(c) {
  const kwh = numero(c.kwh)
  const total = numero(c.total)
  const energia = numero(c.energia)
  const taxas = [
    { id: 'iluminacaoPublica', valor: ouZero(c.iluminacao) },
    { id: 'bandeira', valor: ouZero(c.bandeira) },
    { id: 'impostosOutros', valor: ouZero(c.outros) },
  ]
  const erros = {}
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(c.mes)) erros.mes = 'Escolha o mês (ano-mês, como 2026-11).'
  for (const [campo, valor] of Object.entries({ kwh, total, energia })) if (!(valor > 0)) erros[campo] = 'Digite um número maior que zero.'
  for (const [i, campo] of ['iluminacao', 'bandeira', 'outros'].entries()) if (!(taxas[i].valor >= 0)) erros[campo] = 'Digite zero ou um número positivo.'
  for (const campo of ['total', 'energia', 'iluminacao', 'bandeira', 'outros']) {
    const valor = ouZero(c[campo])
    if (Number.isFinite(valor) && (Number(valor.toFixed(2)) !== valor || !Number.isSafeInteger(Math.round(valor * 100)))) erros[campo] = 'Informe um valor em reais com até duas casas decimais.'
  }
  const tarifaDigitada = String(c.tarifa ?? '').trim() !== ''
  const tarifa = tarifaDigitada ? numero(c.tarifa) : energia / kwh
  if (tarifaDigitada && !(tarifa > 0)) erros.tarifa = 'Digite um número maior que zero.'
  const valida = Object.keys(erros).length === 0
  const centavos = valor => Math.round(valor * 100)
  const somaDigitada = centavos(energia) + taxas.reduce((s, t) => s + centavos(t.valor), 0)
  const calculada = valida ? calcularConta({ kwh, tarifaKwh: tarifa, taxas }) : null
  const conta = calculada && {
    ...calculada,
    energia: Number(calculada.energia.toFixed(2)),
    total: Number(calculada.total.toFixed(2)),
  }
  return {
    erros,
    valida,
    kwh,
    total,
    tarifa,
    tarifaDigitada,
    taxas,
    conta,
    diferenca: valida && somaDigitada !== centavos(total) ? (somaDigitada - centavos(total)) / 100 : null,
    diferencaTarifa: calculada && centavos(conta.total) !== somaDigitada ? (centavos(conta.total) - somaDigitada) / 100 : null,
  }
}

// O que está errado num aparelho (null = pode usar)
export function erroDoAparelho(ap) {
  const fator = String(ap.fator ?? '').trim() === '' ? 1 : numero(ap.fator)
  if (!ap.nome.trim()) return 'Escreva o nome.'
  if (!(numero(ap.potencia) > 0)) return 'A potência precisa ser maior que zero.'
  if (!(numero(ap.horas) >= 0 && numero(ap.horas) <= 24)) return 'As horas por dia vão de 0 a 24.'
  if (!(Number.isInteger(numero(ap.dias)) && numero(ap.dias) >= 0 && numero(ap.dias) <= 31)) return 'Os dias por mês vão de 0 a 31.'
  if (!(fator > 0 && fator <= 1)) return 'O fator de ciclo vai de 0,01 a 1.'
  return null
}

// kWh/mês = W x h/dia x dias / 1000 (x fator de ciclo)
export function kwhEstimado(ap, diasNoMes = 31) {
  if (erroDoAparelho(ap)) return 0
  const fator = String(ap.fator ?? '').trim() === '' ? 1 : numero(ap.fator)
  return (numero(ap.potencia) * numero(ap.horas) * Math.min(numero(ap.dias), diasNoMes) * fator) / 1000
}

export const leituraValida = (l) => /^\d{4}-\d{2}-\d{2}$/.test(l.data) && !Number.isNaN(Date.parse(l.data)) && new Date(l.data).toISOString().slice(0, 10) === l.data && numero(l.kwh) >= 0 && numero(l.horas) > 0

export function classificarLeituras(casa) {
  const vistas = new Set()
  const intervalos = new Map()
  return casa.leituras.map(l => {
    if (!leituraValida(l)) return 'Preencha uma data válida, o consumo e a duração.'
    if (!l.data.startsWith(casa.conta.mes + '-')) return 'Fora do mês da fatura.'
    const chave = JSON.stringify([l.data, l.inicio || '', l.aparelho, numero(l.kwh), numero(l.horas)])
    if (vistas.has(chave)) return 'Repetida. A primeira ocorrência já entrou no cálculo.'
    if (l.inicio) {
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(l.inicio)) return 'Confira o horário de início.'
      const inicio = Date.parse(l.data + 'T' + l.inicio + ':00Z')
      const fim = inicio + numero(l.horas) * 3600000
      const limite = new Date(l.data)
      limite.setUTCMonth(limite.getUTCMonth() + 1, 1)
      if (fim > limite.getTime()) return 'O intervalo ultrapassa o mês da fatura.'
      const usados = intervalos.get(l.aparelho) ?? []
      if (usados.some(([a,b]) => inicio < b && a < fim)) return 'O intervalo coincide com outra leitura deste aparelho.'
      usados.push([inicio, fim])
      intervalos.set(l.aparelho, usados)
    }
    vistas.add(chave)
    return null
  })
}

// Leituras de um aparelho levadas para o mês inteiro (null = sem leitura)
function kwhMedido(id, leituras, diasNoMes) {
  const dele = leituras.filter(l => l.aparelho === id)
  if (!dele.length) return null
  const soma = (campo) => dele.reduce((s, l) => s + numero(l[campo]), 0)
  return (soma('kwh') / soma('horas')) * 24 * diasNoMes
}

// Soma dos aparelhos x fatura. Serve para a tela Minha casa e para o resto do app (modo "casa")
export function resultado(casa) {
  const fatura = lerConta(casa.conta)
  const [ano, mes] = fatura.erros.mes ? [2026, 1] : casa.conta.mes.split('-').map(Number)
  const diasNoMes = fatura.erros.mes ? 30 : new Date(ano, mes, 0).getDate()
  const espera = ouZero(casa.espera)
  const motivos = classificarLeituras(casa)
  const leiturasDoMes = casa.leituras.filter((_, i) => !motivos[i])
  const itens = casa.aparelhos.map((ap) => {
    const medido = kwhMedido(ap.id, leiturasDoMes, diasNoMes)
    const invalido = medido === null && Boolean(erroDoAparelho(ap))
    return { ...ap, kwhMes: medido ?? kwhEstimado(ap, diasNoMes), invalido, origem: medido !== null ? 'projetado' : ap.conferido ? 'estimado' : 'exemplo' }
  })
  if (espera > 0)
    itens.push({ id: 'standby', nome: 'Aparelhos em espera', icone: 'Plug', comodo: 'todos', standby: true, potencia: casa.espera, horas: '24', dias: String(diasNoMes), kwhMes: (espera * 24 * diasNoMes) / 1000, origem: 'estimado' })
  itens.sort((x, y) => y.kwhMes - x.kwhMes)
  const estimado = itens.reduce((s, i) => s + i.kwhMes, 0)
  const invalidos = itens.filter(i => i.invalido)
  const consistente = fatura.valida && fatura.diferenca === null && fatura.diferencaTarifa === null
  return { fatura, itens, estimado, invalidos, consistente, erro: fatura.valida ? ((estimado - fatura.kwh) / fatura.kwh) * 100 : null, pronta: consistente && !invalidos.length && Number.isFinite(espera) && estimado > 0, espera, ano, mes }
}

// Monta os dados no mesmo formato do simulador, para Início, Cômodos, Conta, Energia e Comparador.
// Não existe medição por hora ou por dia: o que depende disso fica de fora (as telas olham "casa").
export function dadosDaCasa(casa) {
  const { fatura, itens, estimado, espera, ano, mes } = resultado(casa)
  const { kwh, tarifa, taxas, conta } = fatura
  const emReais = (k) => calcularConta({ kwh: k, tarifaKwh: tarifa }).energia
  const base = kwh
  const porAparelho = itens.map((ap, i) => ({ ...ap, cor: CORES[i] ?? COR_OUTROS, reais: emReais(ap.kwhMes), parte: ap.kwhMes / base, ligado: false }))
  const grupos = [...exemplo.comodos]
  if (porAparelho.some(ap => ap.comodo === 'todos')) grupos.push({ id: 'todos', nome: 'Casa toda · sem localização', icone: 'House' })
  const porComodo = grupos.map(c => {
    const doComodo = porAparelho.filter(ap => ap.comodo === c.id)
    const kwhMes = doComodo.reduce((s, ap) => s + ap.kwhMes, 0)
    return { ...c, itens: doComodo, semDados: !doComodo.length, kwhMes, reais: emReais(kwhMes), parte: kwhMes / base, ligado: false }
  })
  const mesNome = nomeMes(new Date(ano, mes - 1, 1)) + ' de ' + ano
  return {
    casa: true,
    agora: new Date(),
    mesNome,
    mesAnteriorNome: mesNome,
    kwhPrevisto: kwh,
    kwhMesAnterior: kwh,
    kwhEstimado: estimado,
    tarifa,
    taxas,
    emReais,
    conta,
    contaAnterior: conta,
    porAparelho,
    porComodo,
    principais: porAparelho.slice(0, CORES.length),
    fantasmaW: espera,
    fantasmaReais: porAparelho.find((ap) => ap.standby)?.reais ?? 0,
  }
}

// Confere um arquivo importado (ou o que está salvo): devolve só os campos conhecidos, ou null se não servir
export function conferirCasa(x) {
  if (!x || typeof x.conta !== 'object' || !x.conta || !Array.isArray(x.aparelhos) || !Array.isArray(x.leituras)) return null
  if (x.aparelhos.length > 200 || x.leituras.length > 1000) return null
  const registro = o => o && typeof o === 'object' && !Array.isArray(o) && Object.values(o).every(v =>
    v === null || (['string', 'number', 'boolean'].includes(typeof v) && String(v).length <= 80))
  if (![x.conta, ...x.aparelhos, ...x.leituras].every(registro) || !registro({ espera: x.espera ?? '' })) return null
  const texto = (v) => (typeof v === 'string' || typeof v === 'number' ? String(v) : '')
  const campos = (o, nomes) => Object.fromEntries(nomes.map((n) => [n, texto(o?.[n])]))
  const aparelhos = x.aparelhos.slice(0, 200).map((ap) => ({
    ...campos(ap, ['id', 'nome', 'icone', 'potencia', 'horas', 'dias', 'fator']),
    comodo: COMODOS.some((c) => c.id === ap?.comodo) ? ap.comodo : 'todos',
    conferido: ap?.conferido === true,
  }))
  const ids = aparelhos.map((ap) => ap.id)
  if (ids.some((id) => !id || id === 'standby') || new Set(ids).size !== ids.length) return null
  if (x.leituras.some(l => !l || !ids.includes(texto(l.aparelho)))) return null
  return {
    conta: campos(x.conta, Object.keys(CASA_VAZIA.conta)),
    aparelhos,
    espera: texto(x.espera),
    leituras: x.leituras.map(l => campos(l, ['data', 'aparelho', 'kwh', 'horas', 'inicio'])),
  }
}
