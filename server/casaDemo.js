import { aparelhos, USOS } from '../src/lib/casaDemo.js'

// API do controle remoto da casa de demonstração.
// A mesma regra roda no Vite (computador, memória) e no Vercel (api/casa-demo.js, banco Redis).
const DURACAO_CONVITE = 2 * 3600_000 // o QR vale 2 horas: tempo de uma apresentação
const VIDA_CASA = 6 * 3600 // segundos: casa sem uso some sozinha do banco
const PASSOS = [1, 168, 720] // avanço rápido: 1 hora, 1 semana, 1 mês

const token = () => Array.from(crypto.getRandomValues(new Uint8Array(24)), n => n.toString(16).padStart(2, '0')).join('')
// geladeira e freezer já começam ligados
const novoControle = () => Object.fromEntries(aparelhos.map(a => [a.id, { minutos: 0, inicio: a.automatico ? 0 : null }]))

function estado(casa, agora, contato) {
  const minuto = Math.max(0, (agora - casa.inicio) / 1000) // 1 segundo real = 1 minuto na casa
  return {
    minuto: minuto + (casa.avanco ?? 0),
    ultimaAcao: casa.ultimaAcao ?? null,
    fechamento: casa.fechamento ?? null,
    expiraEm: casa.convite?.fim ?? 0,
    conectado: Boolean(casa.convite?.celular && agora - (contato ?? 0) < 5000),
    celularEntrou: Boolean(casa.convite?.celular),
    agora,
    aparelhos: aparelhos.map(a => {
      const controle = casa.controles[a.id]
      const ativo = controle.inicio !== null
      const minutos = controle.minutos + (ativo ? minuto - controle.inicio : 0)
      return { id: a.id, ativo, kwh: a.watts * minutos / 60000 }
    }),
  }
}

// Guarda em memória (computador e testes). O Vercel usa o Redis com as mesmas três funções.
export function memoria() {
  const dados = new Map()
  return {
    ler: async k => { const d = dados.get(k); return d && d.fim > Date.now() ? d.valor : null },
    gravar: async (k, valor, segundos) => { dados.set(k, { valor, fim: Date.now() + segundos * 1000 }) },
    apagar: async k => { dados.delete(k) },
  }
}

// Recebe o pedido já lido ({ acao, ... }) e devolve { status, corpo }
export async function tratar(pedido, banco, agora = Date.now()) {
  const erro = (status, texto) => ({ status, corpo: { erro: texto } })
  const { acao, chave, codigo, celular, id, ligar, horas, modo } = pedido ?? {}
  const salvar = casa => banco.gravar('casa:' + casa.chave, casa, VIDA_CASA)

  if (acao === 'criar') {
    const casa = { chave: token(), inicio: agora, controles: novoControle(), convite: null }
    await salvar(casa)
    return { status: 200, corpo: { chave: casa.chave, ...estado(casa, agora) } }
  }

  const anfitriao = typeof chave === 'string' && /^[a-f0-9]{48}$/.test(chave)
  if (!anfitriao && (typeof codigo !== 'string' || !/^[a-f0-9]{48}$/.test(codigo))) return erro(400, 'Pedido inválido.')
  const chaveDaCasa = anfitriao ? chave : await banco.ler('convite:' + codigo)
  const casa = chaveDaCasa && await banco.ler('casa:' + chaveDaCasa)
  if (!casa || (!anfitriao && casa.convite?.codigo !== codigo) || (!anfitriao && casa.convite.fim <= agora))
    return erro(410, anfitriao || !codigo ? 'Casa indisponível. Abra uma nova demonstração.' : 'Este QR expirou. Gere um novo no computador.')

  let contato = null
  if (anfitriao && casa.convite) contato = await banco.ler('contato:' + casa.convite.codigo)
  if (!anfitriao) {
    if (typeof celular !== 'string' || !/^[a-f0-9]{48}$/.test(celular)) return erro(403, 'Celular inválido.')
    const entrouAgora = acao === 'entrar' && !casa.convite.celular
    if (entrouAgora) casa.convite.celular = celular
    if (casa.convite.celular !== celular) return erro(403, 'Este QR já está em uso em outro celular. Gere um novo no computador.')
    contato = agora
    // separado da casa: o "estou aqui" do celular não sobrescreve comandos
    await Promise.all([banco.gravar('contato:' + codigo, agora, 60), entrouAgora && salvar(casa)])
  }

  const minuto = (agora - casa.inicio) / 1000
  const origem = anfitriao ? 'computador' : 'celular'
  if (acao === 'convidar' && anfitriao) {
    if (casa.convite) await banco.apagar('convite:' + casa.convite.codigo)
    casa.convite = { codigo: token(), fim: agora + DURACAO_CONVITE, celular: null }
    await banco.gravar('convite:' + casa.convite.codigo, casa.chave, DURACAO_CONVITE / 1000)
  } else if (acao === 'encerrar' && anfitriao) {
    if (casa.convite) await banco.apagar('convite:' + casa.convite.codigo)
    casa.convite = null
  } else if (acao === 'reiniciar' && anfitriao) {
    Object.assign(casa, { inicio: agora, avanco: 0, controles: novoControle(), ultimaAcao: null, fechamento: null })
  } else if (acao === 'avancar') {
    if (!PASSOS.includes(horas)) return erro(400, 'Período inválido.')
    const ativos = Object.values(casa.controles).filter(item => item.inicio !== null)
    for (const item of ativos) item.minutos += horas * 60
    casa.avanco = (casa.avanco ?? 0) + horas * 60
    casa.ultimaAcao = { tipo: 'avanco', horas, origem }
  } else if (acao === 'usar') {
    // ex.: banho de 20 min: o chuveiro conta 20 min e o que já está ligado também (o tempo passa)
    const aparelho = aparelhos.find(a => a.id === id)
    const uso = aparelho && USOS[aparelho.nome]
    if (!uso) return erro(400, 'Uso inválido.')
    const [, minutos] = uso
    for (const [chaveItem, item] of Object.entries(casa.controles)) if (item.inicio !== null || chaveItem === id) item.minutos += minutos
    casa.avanco = (casa.avanco ?? 0) + minutos
    casa.ultimaAcao = { tipo: 'usar', id, minutos, origem }
  } else if (acao === 'simular') {
    // Um mês de uso normal de 3 pessoas (minutos por dia de cada aparelho × 30). "falha": geladeira com defeito gasta o triplo
    if (!['normal', 'falha'].includes(modo)) return erro(400, 'Simulação inválida.')
    for (const a of aparelhos) casa.controles[a.id].minutos += a.minutosDia * 30 * (modo === 'falha' && a.nome === 'Geladeira' ? 3 : 1)
    casa.avanco = (casa.avanco ?? 0) + 30 * 1440
    casa.ultimaAcao = { tipo: 'simular', modo, origem }
  } else if (acao === 'finalizar') {
    // Fecha o mês: guarda o consumo de cada aparelho para o relatório e zera a conta do mês seguinte
    const atual = estado(casa, agora)
    if (!atual.aparelhos.some(a => a.kwh > 0)) return erro(409, 'Use algum aparelho antes de fechar o mês.')
    for (const item of Object.values(casa.controles)) {
      item.minutos = 0
      if (item.inicio !== null) item.inicio = minuto
    }
    casa.fechamento = { numero: (casa.fechamento?.numero ?? 0) + 1, aparelhos: atual.aparelhos.map(({ id, kwh }) => ({ id, kwh })), anterior: casa.fechamento?.aparelhos ?? null }
    casa.ultimaAcao = { tipo: 'finalizar', origem }
  } else if (acao === 'alternar') {
    const aparelho = aparelhos.find(a => a.id === id)
    if (!aparelho || typeof ligar !== 'boolean' || aparelho.automatico) return erro(400, 'Comando inválido.')
    const item = casa.controles[id]
    if (ligar !== (item.inicio !== null)) {
      if (!ligar) item.minutos += minuto - item.inicio
      item.inicio = ligar ? minuto : null
      casa.ultimaAcao = { id, ligar, origem }
    }
  } else if (!['estado', 'entrar'].includes(acao)) {
    return erro(403, 'Ação indisponível.')
  }

  if (!['estado', 'entrar'].includes(acao)) await salvar(casa) // consultar não grava: evita apagar o comando do outro aparelho
  return { status: 200, corpo: { ...estado(casa, agora, contato), ...(anfitriao ? { codigo: casa.convite?.codigo } : {}) } }
}

// Lê o corpo do pedido HTTP com limite de tamanho
export async function lerCorpo(req) {
  let corpo = ''
  for await (const parte of req) {
    corpo += parte
    if (corpo.length > 4096) throw Object.assign(new Error('Pedido muito grande.'), { status: 413 })
  }
  return JSON.parse(corpo)
}

export async function responderHttp(req, res, banco) {
  const enviar = (status, dados) => {
    res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
    res.end(JSON.stringify(dados))
  }
  if (req.method !== 'POST') return enviar(405, { erro: 'Método inválido.' })
  try {
    const { status, corpo } = await tratar(await lerCorpo(req), banco)
    enviar(status, corpo)
  } catch (e) {
    enviar(e.status ?? 400, { erro: e.status ? e.message : 'Pedido inválido.' })
  }
}

// Plugin do Vite: a API roda dentro do npm run dev / preview
export default function casaDemoApi() {
  const banco = memoria()
  const middleware = (req, res, next) => req.url?.split('?')[0] === '/api/casa-demo' ? responderHttp(req, res, banco) : next()
  return {
    name: 'casa-demo-api',
    configureServer(server) { server.middlewares.use(middleware) },
    configurePreviewServer(server) { server.middlewares.use(middleware) },
  }
}
