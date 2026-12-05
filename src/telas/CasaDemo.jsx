import { chaveSessao } from '../lib/armazenamento'
import { useEffect, useRef, useState } from 'react'
import { chamar } from '../lib/apiCasaDemo.js'
import { FileText, Lock } from 'lucide-react'
import { iconeDoAparelho } from '../components/IconeAparelho.jsx'
import Tela from '../components/Tela.jsx'
import { comodos, consumoDaSessao, USOS } from '../lib/casaDemo.js'

const numero = (n, casas = 2) => n.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas })
const dinheiro = n => 'R$ ' + numero(n)
const avancos = [[1, '+1 hora'], [168, '+1 semana'], [720, '+1 mês']]
// Identidade do celular guardada no navegador (não só na aba): ler o QR de novo ou recarregar não bloqueia o mesmo celular
function idCelular() {
  const nome = 'ea:controle:celular'
  let id
  try { id = localStorage.getItem(nome) } catch { id = chaveSessao(nome) }
  if (!id) {
    id = Array.from(crypto.getRandomValues(new Uint8Array(24)), n => n.toString(16).padStart(2, '0')).join('')
    try { localStorage.setItem(nome, id) } catch { chaveSessao(nome, id) }
  }
  return id
}

export default function CasaDemo({ convite }) {
  const celular = useRef(null)
  const ocupado = useRef(false)
  const [estado, setEstado] = useState(null)
  const [erro, setErro] = useState('')
  const [pendente, setPendente] = useState(false)
  const [enviando, setEnviando] = useState(() => new Set()) // aparelhos esperando o servidor: ficam travados até a resposta
  const emEnvio = useRef(0) // comandos a caminho do servidor: a consulta não pode desfazer o que a pessoa acabou de tocar
  const [aviso, setAviso] = useState('')
  useEffect(() => {
    let ativo = true
    let entrou = false
    let intervalo
    let abortador
    let limite
    const buscar = async () => {
      if (ocupado.current) return
      ocupado.current = true
      abortador = new AbortController()
      limite = setTimeout(() => abortador.abort(), 4500)
      try {
        if (!celular.current) celular.current = idCelular(convite)
        const resultado = await chamar({ acao: entrou ? 'estado' : 'entrar', codigo: convite, celular: celular.current }, abortador.signal)
        if (!ativo) return
        entrou = true
        if (!emEnvio.current) setEstado(atual => !atual || resultado.agora >= atual.agora ? resultado : atual)
        setErro('')
      } catch (e) {
        if (!ativo) return
        setErro(e.name === 'AbortError' || e instanceof TypeError ? 'Conexão perdida. Tentando reconectar…' : e.message)
        if ([403, 410].includes(e.status)) {
          setEstado(null)
          clearInterval(intervalo)
        }
      } finally {
        clearTimeout(limite)
        ocupado.current = false
      }
    }
    intervalo = setInterval(buscar, 1000)
    buscar()
    return () => {
      ativo = false
      clearInterval(intervalo)
      clearTimeout(limite)
      abortador?.abort()
    }
  }, [convite])

  async function comando(acao, dados = {}) {
    const ligarDesligar = acao === 'alternar'
    if (pendente && !ligarDesligar) return
    if (ligarDesligar && enviando.has(dados.id)) return // evita toques repetidos (corrida de comandos)
    if (ligarDesligar) setEnviando(s => new Set(s).add(dados.id))
    // ligar/desligar muda o botão na hora e confirma com o servidor depois
    if (ligarDesligar) setEstado(atual => ({ ...atual, aparelhos: atual.aparelhos.map(a => a.id === dados.id ? { ...a, ativo: dados.ligar } : a) }))
    else setPendente(true)
    emEnvio.current++
    try {
      const [resultado] = await Promise.all([chamar({ acao, codigo: convite, celular: celular.current, ...dados }), ligarDesligar && new Promise(r => setTimeout(r, 600))])
      setEstado(atual => !atual || resultado.agora >= atual.agora ? resultado : atual)
      setErro('')
      if (acao === 'avancar') setAviso(`Pronto: ${avancos.find(([h]) => h === dados.horas)[1].slice(1)} de uso foi para a conta.`)
      if (acao === 'usar') setAviso(`Pronto: ${USOS[consumo.itens.find(a => a.id === dados.id).nome][0].replace(/^./, l => l.toLowerCase())} foi para a conta.`)
      if (acao === 'simular') setAviso(dados.modo === 'falha' ? 'Pronto: um mês com a geladeira com defeito foi para a conta. Finalize o mês para ver o rombo.' : 'Pronto: um mês de uso normal de 3 pessoas foi para a conta.')
      if (acao === 'finalizar') setAviso('Mês fechado. O relatório abriu no computador e a conta deste mês começou do zero.')
    } catch (e) {
      setAviso(e.name === 'TimeoutError' || e instanceof TypeError ? 'Confira o último comando confirmado ao reconectar antes de repetir.' : '')
      setErro(e.message)
      if (convite && [403, 410].includes(e.status)) setEstado(null)
    } finally {
      emEnvio.current--
      if (ligarDesligar) setEnviando(s => { const n = new Set(s); n.delete(dados.id); return n })
      if (!ligarDesligar) setPendente(false)
    }
  }

  const consumo = estado && consumoDaSessao(estado)
  const { kwh, watts, custo } = consumo ?? {}
  const quantidade = consumo?.ligados.length ?? 0

  return (
    <Tela titulo="Controle da casa" subtitulo="Ligue e desligue os aparelhos. A conta aparece no computador." ampla>
      {erro && <p role="alert" className="cartao mb-3">{erro}</p>}
      {!estado && !erro && <p role="status">Conectando à casa…</p>}
      {estado && <>
        {/* resumo fixo no topo: o que está ligado agora e quanto já deu a conta */}
        <header className="cartao sticky top-0 z-50 mb-4 shadow-lg flex flex-wrap items-center justify-between gap-x-3">
          <span className="leading-tight"><span className="block text-sm font-bold text-suave">Ligados agora</span><b className="text-lg">{quantidade} · {numero(watts, 0)} W</b></span>
          <span className="text-right leading-tight"><span className="block text-sm font-bold text-suave">Conta até agora</span><b className="text-2xl tabular-nums">{dinheiro(custo)}</b></span>
          {aviso && <p role="status" className="w-full border-t border-borda pt-2 text-sm font-semibold text-amarelo">{aviso}</p>}
        </header>

        <div className="space-y-4">
          {comodos.map((c, i) => (
            <section key={c.nome}>
              <h2 className="mb-2 text-lg font-black"><span aria-hidden="true">{c.icone}</span> {c.nome}</h2>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {consumo.itens.filter(a => a.comodo === i).map(a => {
                  const Icone = iconeDoAparelho(a.nome)
                  return (
                    <div key={a.id} className={'cartao flex min-w-0 flex-col gap-2 border-2 !p-0 transition-colors ' + (a.ativo ? 'border-amarelo bg-amarelo/10' : 'border-borda')}>
                    <button aria-pressed={a.ativo} disabled={a.automatico || enviando.has(a.id) || Boolean(erro)} aria-busy={enviando.has(a.id)} onClick={() => comando('alternar', { id: a.id, ligar: !a.ativo })}
                      aria-label={`${a.nome}, ${comodos[a.comodo].nome}: ${a.automatico ? 'sempre ligado' : a.ativo ? 'ligado' : 'desligado'}`}
                      className="min-w-0 flex-1 p-4 pb-0 text-left">
                      <span className="flex items-center justify-between gap-1">
                        <Icone size={24} aria-hidden="true" className={a.ativo ? 'text-amarelo' : 'text-suave'} />
                        {a.automatico ? <Lock size={16} aria-hidden="true" className="text-suave" /> : <span aria-hidden="true" className="chave-demo" data-ligada={a.ativo || undefined} data-esperando={enviando.has(a.id) || undefined}><span /></span>}
                      </span>
                      <strong className="mt-2 block leading-tight">{a.nome}</strong>
                      {a.automatico && <span className="text-sm font-semibold text-suave">Sempre ligado</span>}
                    </button>
                    {USOS[a.nome]
                      ? <button className="mx-2 mb-2 min-h-10 rounded-xl bg-fundo-2 px-2 text-sm font-bold text-marca disabled:opacity-50" disabled={pendente || Boolean(erro)} onClick={() => comando('usar', { id: a.id })}>{USOS[a.nome][0]}</button>
                      : <span className="pb-2" />}
                    </div>
                  )
                })}
              </div>
            </section>
          ))}
        </div>

        <section className="cartao mt-5">
          <h2 className="font-black">Adiantar o tempo</h2>
          <p className="mb-2 text-sm text-suave">Conta como se o que está ligado ficasse ligado por esse tempo.</p>
          <div className="grid grid-cols-3 gap-2">{avancos.map(([horas, texto]) =>
            <button key={horas} className="botao min-h-12 bg-marca px-1 text-sobre-marca disabled:opacity-50" disabled={pendente || Boolean(erro)} onClick={() => comando('avancar', { horas })}>{texto}</button>)}
          </div>
          <h2 className="mt-4 font-black">Simular um mês inteiro</h2>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <button className="botao min-h-12 bg-fundo-2 text-marca" disabled={pendente || Boolean(erro)} onClick={() => comando('simular', { modo: 'normal' })}>Uso normal (3 pessoas)</button>
            <button className="botao min-h-12 border-2 border-laranja bg-laranja/10" disabled={pendente || Boolean(erro)} onClick={() => comando('simular', { modo: 'falha' })}>Geladeira com defeito</button>
          </div>
          <button className="botao mt-3 min-h-12 w-full border-2 border-marca text-marca" disabled={!kwh || pendente || Boolean(erro)} onClick={() => comando('finalizar')}>
            <FileText size={20} aria-hidden="true" /> Finalizar o mês
          </button>
        </section>
        <p className="mt-3 text-sm text-suave">{numero(kwh, 1)} kWh · na casa, cada segundo real conta como 1 minuto</p>
      </>}
    </Tela>
  )
}
