import { responderHttp } from '../server/casaDemo.js'

// Vercel: mesma API, guardando a casa no Redis (Upstash) para o celular e o computador verem a mesma casa.
const URL_BANCO = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL
const TOKEN_BANCO = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN

async function redis(...comando) {
  const resposta = await fetch(URL_BANCO, { method: 'POST', headers: { Authorization: `Bearer ${TOKEN_BANCO}` }, body: JSON.stringify(comando) })
  if (!resposta.ok) throw Object.assign(new Error('Banco da demonstração indisponível.'), { status: 503 })
  return (await resposta.json()).result
}

const banco = {
  ler: async k => { const v = await redis('GET', k); return v === null ? null : JSON.parse(v) },
  gravar: (k, valor, segundos) => redis('SET', k, JSON.stringify(valor), 'EX', Math.ceil(segundos)),
  apagar: k => redis('DEL', k),
}

export default async function handler(req, res) {
  if (!URL_BANCO || !TOKEN_BANCO) {
    res.writeHead(503, { 'Content-Type': 'application/json' })
    return res.end(JSON.stringify({ erro: 'O banco da demonstração não está configurado no Vercel.' }))
  }
  return responderHttp(req, res, banco)
}
