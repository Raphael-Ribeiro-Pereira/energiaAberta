import { randomBytes } from 'node:crypto'
import { networkInterfaces } from 'node:os'
import { aparelhos, minutosGeladeira } from '../src/lib/casaDemo.js'

const duracao = 15 * 60_000
const token = () => randomBytes(24).toString('hex')
const novoControle = () => Object.fromEntries(aparelhos.map(a => [a.id, { minutos: 0, inicio: null, fim: null }]))

function estado(casa, agora) {
  const minuto = Math.max(0, (agora - casa.inicio) / 1000)
  return {
    minuto,
    expiraEm: casa.convite?.fim ?? 0,
    conectado: Boolean(casa.convite?.celular && casa.convite.fim > agora),
    agora,
    aparelhos: aparelhos.map(a => {
      const controle = casa.controles[a.id]
      const ativo = a.automatico ? minuto % 24 < 8 : controle.inicio !== null && (controle.fim === null || minuto < controle.fim)
      const minutos = a.automatico ? minutosGeladeira(minuto) : controle.minutos +
        (controle.inicio === null ? 0 : Math.min(minuto, controle.fim ?? minuto) - controle.inicio)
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
      const { acao, chave, codigo, celular, id, ligar } = JSON.parse(corpo)
      const agora = Date.now()
      for (const [key, casa] of casas) {
        if (casa.convite?.fim <= agora) encerrar(casa)
        if (agora - casa.acesso > 3 * 3600_000) {
          encerrar(casa)
          casas.delete(key)
        }
      }
      if (acao === 'criar') {
        if (casas.size >= 200) return responder(503, { erro: 'Limite de casas atingido.' })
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
        casa.controles = novoControle()
      } else if (acao === 'alternar') {
        const aparelho = aparelhos.find(a => a.id === id && !a.automatico)
        if (!aparelho || typeof ligar !== 'boolean') return responder(400, { erro: 'Comando inválido.' })
        const minuto = (agora - casa.inicio) / 1000
        const item = casa.controles[id]
        if (item.inicio !== null && (item.fim <= minuto && item.fim !== null || !ligar)) {
          item.minutos += Math.min(minuto, item.fim ?? minuto) - item.inicio
          item.inicio = null
          item.fim = null
        }
        if (ligar && item.inicio === null) {
          item.inicio = minuto
          item.fim = aparelho.sessao ? minuto + aparelho.sessao : null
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
