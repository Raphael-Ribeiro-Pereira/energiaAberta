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
  if (!/^\d[\d.,]*$/.test(t)) return NaN
  if (t.includes(',')) return Number(t.replace(/\./g, '').replace(',', '.'))
  return Number(/^[1-9]\d{0,2}(\.\d{3})+$/.test(t) ? t.replace(/\./g, '') : t)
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
  const tarifaDigitada = String(c.tarifa ?? '').trim() !== ''
  const tarifa = tarifaDigitada ? numero(c.tarifa) : energia / kwh
  if (tarifaDigitada && !(tarifa > 0)) erros.tarifa = 'Digite um número maior que zero.'
  const valida = Object.keys(erros).length === 0
  const somaDigitada = energia + taxas.reduce((s, t) => s + t.valor, 0)
  const conta = valida ? calcularConta({ kwh, tarifaKwh: tarifa, taxas }) : null
  return {
    erros,
    valida,
    kwh,
    total,
    tarifa,
    tarifaDigitada,
    taxas,
    conta,
    // 0,005: folga de arredondamento, para R$ 1,00 exato não acusar
    diferenca: total > 0 && Math.abs(somaDigitada - total) > 1.005 ? somaDigitada - total : null,
    diferencaTarifa: conta && Math.abs(conta.total - somaDigitada) > 1.005 ? conta.total - somaDigitada : null,
  }
}

// O que está errado num aparelho (null = pode usar)
export function erroDoAparelho(ap) {
  const fator = String(ap.fator ?? '').trim() === '' ? 1 : numero(ap.fator)
  if (!ap.nome.trim()) return 'Escreva o nome.'
  if (!(numero(ap.potencia) > 0)) return 'A potência precisa ser maior que zero.'
  if (!(numero(ap.horas) >= 0 && numero(ap.horas) <= 24)) return 'As horas por dia vão de 0 a 24.'
  if (!(numero(ap.dias) >= 0 && numero(ap.dias) <= 31)) return 'Os dias por mês vão de 0 a 31.'
  if (!(fator > 0 && fator <= 1)) return 'O fator de ciclo vai de 0,01 a 1.'
  return null
}

// kWh/mês = W x h/dia x dias / 1000 (x fator de ciclo)
export function kwhEstimado(ap) {
  if (erroDoAparelho(ap)) return 0
  const fator = String(ap.fator ?? '').trim() === '' ? 1 : numero(ap.fator)
  return (numero(ap.potencia) * numero(ap.horas) * numero(ap.dias) * fator) / 1000
}

export const leituraValida = (l) => /^\d{4}-\d{2}-\d{2}$/.test(l.data) && numero(l.kwh) >= 0 && numero(l.horas) > 0

// Leituras de um aparelho levadas para o mês inteiro (null = sem leitura)
function kwhMedido(id, leituras, diasNoMes) {
  const dele = leituras.filter((l) => l.aparelho === id && leituraValida(l))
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
  const itens = casa.aparelhos.map((ap) => {
    const medido = kwhMedido(ap.id, casa.leituras, diasNoMes)
    return { ...ap, kwhMes: medido ?? kwhEstimado(ap), origem: medido !== null ? 'real' : ap.conferido ? 'estimado' : 'exemplo' }
  })
  if (espera > 0)
    itens.push({ id: 'standby', nome: 'Aparelhos em espera', icone: 'Plug', comodo: 'todos', standby: true, potencia: casa.espera, horas: '24', dias: String(diasNoMes), kwhMes: (espera * 24 * diasNoMes) / 1000, origem: 'estimado' })
  itens.sort((x, y) => y.kwhMes - x.kwhMes)
  const estimado = itens.reduce((s, i) => s + i.kwhMes, 0)
  return { fatura, itens, estimado, erro: fatura.valida ? ((estimado - fatura.kwh) / fatura.kwh) * 100 : null, pronta: fatura.valida && estimado > 0, espera, ano, mes }
}

// Monta os dados no mesmo formato do simulador, para Início, Cômodos, Conta, Energia e Comparador.
// Não existe medição por hora ou por dia: o que depende disso fica de fora (as telas olham "casa").
export function dadosDaCasa(casa) {
  const { fatura, itens, estimado, espera, ano, mes } = resultado(casa)
  const { kwh, tarifa, taxas, conta } = fatura
  const emReais = (k) => calcularConta({ kwh: k, tarifaKwh: tarifa }).energia
  const base = Math.max(kwh, estimado) // se os aparelhos passam da fatura, as partes ainda somam 100%
  const porAparelho = itens.map((ap, i) => ({ ...ap, cor: CORES[i] ?? COR_OUTROS, reais: emReais(ap.kwhMes), parte: ap.kwhMes / base, ligado: false }))
  const porComodo = exemplo.comodos.map((c) => {
    const doComodo = porAparelho
      .filter((ap) => ap.comodo === c.id || ap.comodo === 'todos')
      .map((ap) => {
        const k = ap.comodo === 'todos' ? ap.kwhMes / exemplo.comodos.length : ap.kwhMes
        return { ...ap, kwhMes: k, reais: emReais(k) }
      })
    const kwhMes = doComodo.reduce((s, ap) => s + ap.kwhMes, 0)
    return { ...c, itens: doComodo, kwhMes, reais: emReais(kwhMes), parte: kwhMes / base, ligado: false }
  })
  const mesNome = nomeMes(new Date(ano, mes - 1, 1))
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
  const texto = (v) => (typeof v === 'string' || typeof v === 'number' ? String(v).slice(0, 80) : '')
  const campos = (o, nomes) => Object.fromEntries(nomes.map((n) => [n, texto(o?.[n])]))
  const aparelhos = x.aparelhos.slice(0, 200).map((ap) => ({
    ...campos(ap, ['id', 'nome', 'icone', 'potencia', 'horas', 'dias', 'fator']),
    comodo: COMODOS.some((c) => c.id === ap?.comodo) ? ap.comodo : 'todos',
    conferido: ap?.conferido === true,
  }))
  const ids = aparelhos.map((ap) => ap.id)
  if (ids.some((id) => !id || id === 'standby') || new Set(ids).size !== ids.length) return null
  return {
    conta: campos(x.conta, Object.keys(CASA_VAZIA.conta)),
    aparelhos,
    espera: texto(x.espera),
    leituras: x.leituras.slice(0, 1000).map((l) => campos(l, ['data', 'aparelho', 'kwh', 'horas'])),
  }
}
