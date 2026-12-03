import { randomBytes } from 'node:crypto'
import { networkInterfaces } from 'node:os'
import { aparelhos } from '../src/lib/casaDemo.js'

const duracao = 15 * 60_000
const token = () => randomBytes(24).toString('hex')
const novoControle = () => Object.fromEntries(aparelhos.map(a => [a.id, { minutos: 0, inicio: null }]))

function estado(casa, agora) {
  const minuto = Math.max(0, (agora - casa.inicio) / 1000)
  return {
    minuto: minuto + (casa.avanco ?? 0),
    ultimaAcao: casa.ultimaAcao ?? null,
    fechamento: casa.fechamento ?? null,
    expiraEm: casa.convite?.fim ?? 0,
    conectado: Boolean(casa.convite?.celular && agora - casa.convite.ultimoContato < 5000),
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

export default function casaDemoApi() {
  const casas = new Map()
  const convites = new Map()

  function encerrar(casa) {
    if (casa.convite) convites.delete(casa.convite.codigo)
    casa.convite = null
  }

  async function middleware(req, res, next) {
    if (req.url?.split('?')[0] !== '/api/casa-demo') return next()
    const responder = (status, data) => {
      res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      res.end(JSON.stringify(data))
    }
    if (req.method !== 'POST') return responder(405, { erro: 'Método inválido.' })
    try {
      let corpo = ''
      for await (const parte of req) {
        corpo += parte
        if (corpo.length > 4096) return responder(413, { erro: 'Pedido muito grande.' })
      }
      const { acao, chave, codigo, celular, id, ligar, horas } = JSON.parse(corpo)
      const agora = Date.now()
      for (const [key, casa] of casas) {
        if (casa.convite?.fim <= agora) encerrar(casa)
        if (agora - casa.acesso > 3 * 3600_000) {
          encerrar(casa)
          casas.delete(key)
        }
      }
      if (acao === 'criar') {
        if (casas.size >= 200) return responder(503, { erro: 'As 200 casas estão em uso. Retome uma aba que já tem uma casa. Esta página tentará novamente quando uma vaga estiver livre.' })
        const chave = token()
        const casa = { inicio: agora, acesso: agora, controles: novoControle(), convite: null }
        casas.set(chave, casa)
        return responder(200, { chave, ...estado(casa, agora) })
      }

      const anfitriao = casas.has(chave)
      const casa = anfitriao ? casas.get(chave) : convites.get(codigo)
      if (!casa) return responder(410, { erro: anfitriao || !codigo ? 'Casa indisponível. Abra uma nova demonstração.' : 'Sessão encerrada. Peça um novo QR code.' })
      if (!anfitriao) {
        const convite = casa.convite
        if (typeof celular !== 'string' || !/^[a-f0-9]{48}$/.test(celular)) return responder(403, { erro: 'Celular inválido.' })
        if (acao === 'entrar' && !convite.celular) convite.celular = celular
        if (convite.celular !== celular) return responder(403, { erro: 'Este convite já está em uso ou foi encerrado.' })
        convite.ultimoContato = agora
      }
      casa.acesso = agora

      if (acao === 'convidar' && anfitriao) {
        encerrar(casa)
        const codigo = token()
        casa.convite = { codigo, fim: agora + duracao, celular: null }
        convites.set(codigo, casa)
      } else if (acao === 'encerrar' && anfitriao) {
        encerrar(casa)
      } else if (acao === 'reiniciar' && anfitriao) {
        casa.inicio = agora
        casa.avanco = 0
        casa.controles = novoControle()
        casa.ultimaAcao = null
      } else if (acao === 'avancar') {
        if (![1, 24, 720].includes(horas)) return responder(400, { erro: 'Período inválido.' })
        const ativos = Object.values(casa.controles).filter(item => item.inicio !== null)
        if (!ativos.length) return responder(409, { erro: 'Ligue pelo menos um aparelho.' })
        for (const item of ativos) item.minutos += horas * 60
        casa.avanco = (casa.avanco ?? 0) + horas * 60
        casa.ultimaAcao = { tipo: 'avanco', horas, origem: anfitriao ? 'computador' : 'celular' }
      } else if (acao === 'finalizar') {
        // Fecha o mês: guarda o consumo de cada aparelho para o relatório e zera a conta do mês seguinte
        const atual = estado(casa, agora)
        if (!atual.aparelhos.some(a => a.kwh > 0)) return responder(409, { erro: 'Use algum aparelho antes de fechar o mês.' })
        const minuto = (agora - casa.inicio) / 1000
        for (const item of Object.values(casa.controles)) {
          item.minutos = 0
          if (item.inicio !== null) item.inicio = minuto
        }
        casa.fechamento = { numero: (casa.fechamento?.numero ?? 0) + 1, aparelhos: atual.aparelhos.map(({ id, kwh }) => ({ id, kwh })), anterior: casa.fechamento?.aparelhos ?? null }
        casa.ultimaAcao = { tipo: 'finalizar', origem: anfitriao ? 'computador' : 'celular' }
      } else if (acao === 'alternar') {
        const aparelho = aparelhos.find(a => a.id === id)
        if (!aparelho || typeof ligar !== 'boolean') return responder(400, { erro: 'Comando inválido.' })
        const minuto = (agora - casa.inicio) / 1000
        const item = casa.controles[id]
        if (ligar !== (item.inicio !== null)) {
          if (!ligar) item.minutos += minuto - item.inicio
          item.inicio = ligar ? minuto : null
          casa.ultimaAcao = { id, ligar, origem: anfitriao ? 'computador' : 'celular' }
        }
      } else if (!['estado', 'entrar'].includes(acao)) {
        return responder(403, { erro: 'Ação indisponível.' })
      }

      const prioridade = ip => ip.startsWith('192.168.') ? 0 : ip.startsWith('10.') ? 1 : 2
      const ips = anfitriao ? Object.values(networkInterfaces()).flat()
        .filter(i => i?.family === 'IPv4' && !i.internal).map(i => i.address)
        .sort((a, b) => prioridade(a) - prioridade(b)) : []
      return responder(200, {
        ...estado(casa, agora),
        ...(anfitriao ? { codigo: casa.convite?.codigo, ips } : {}),
      })
    } catch {
      return responder(400, { erro: 'Pedido inválido.' })
    }
  }
  return {
    name: 'casa-demo-api',
    configureServer(server) { server.middlewares.use(middleware) },
    configurePreviewServer(server) { server.middlewares.use(middleware) },
  }
}
