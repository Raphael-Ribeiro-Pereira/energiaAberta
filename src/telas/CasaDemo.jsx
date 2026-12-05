import { chaveSessao } from '../lib/armazenamento'
import { useEffect, useRef, useState } from 'react'
import { chamar } from '../lib/apiCasaDemo.js'
import { FileText, Lock } from 'lucide-react'
import { iconeDoAparelho } from '../components/IconeAparelho.jsx'
import Tela from '../components/Tela.jsx'
import { comodos, consumoDaSessao } from '../lib/casaDemo.js'

const numero = (n, casas = 2) => n.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas })
const dinheiro = n => 'R$ ' + numero(n)
const avancos = [[1, '+1 hora'], [168, '+1 semana'], [720, '+1 mês']]
function idCelular(convite) {
  const nome = 'ea:controle:' + convite
  let id = chaveSessao(nome)
  if (!id) {
    id = Array.from(crypto.getRandomValues(new Uint8Array(24)), n => n.toString(16).padStart(2, '0')).join('')
    chaveSessao(nome, id)
  }
  return id
}

export default function CasaDemo({ convite }) {
  const celular = useRef(null)
  const ocupado = useRef(false)
  const [estado, setEstado] = useState(null)
  const [erro, setErro] = useState('')
  const [pendente, setPendente] = useState(false)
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
    // ligar/desligar muda o botão na hora e confirma com o servidor depois
    if (ligarDesligar) setEstado(atual => ({ ...atual, aparelhos: atual.aparelhos.map(a => a.id === dados.id ? { ...a, ativo: dados.ligar } : a) }))
    else setPendente(true)
    emEnvio.current++
    try {
      const resultado = await chamar({ acao, codigo: convite, celular: celular.current, ...dados })
      setEstado(atual => !atual || resultado.agora >= atual.agora ? resultado : atual)
      setErro('')
      if (acao === 'avancar') setAviso(`Pronto: ${avancos.find(([h]) => h === dados.horas)[1].slice(1)} de uso foi para a conta.`)
      if (acao === 'simular') setAviso(dados.modo === 'falha' ? 'Pronto: um mês com a geladeira com defeito foi para a conta. Finalize o mês para ver o rombo.' : 'Pronto: um mês de uso normal de 3 pessoas foi para a conta.')
      if (acao === 'finalizar') setAviso('Mês fechado. O relatório abriu no computador e a conta deste mês começou do zero.')
    } catch (e) {
      setAviso(e.name === 'TimeoutError' || e instanceof TypeError ? 'Confira o último comando confirmado ao reconectar antes de repetir.' : '')
      setErro(e.message)
      if (convite && [403, 410].includes(e.status)) setEstado(null)
    } finally {
      emEnvio.current--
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
        <header className="cartao sticky top-24 z-10 mb-4 flex items-center justify-between gap-3">
          <span className="leading-tight"><span className="block text-sm font-bold text-suave">Ligados agora</span><b className="text-lg">{quantidade} · {numero(watts, 0)} W</b></span>
          <span className="text-right leading-tight"><span className="block text-sm font-bold text-suave">Conta até agora</span><b className="text-2xl tabular-nums">{dinheiro(custo)}</b></span>
        </header>

        <div className="space-y-4">
          {comodos.map((c, i) => (
            <section key={c.nome}>
              <h2 className="mb-2 text-lg font-black"><span aria-hidden="true">{c.icone}</span> {c.nome}</h2>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {consumo.itens.filter(a => a.comodo === i).map(a => {
                  const Icone = iconeDoAparelho(a.nome)
                  return (
                    <button key={a.id} aria-pressed={a.ativo} disabled={a.automatico || Boolean(erro)} onClick={() => comando('alternar', { id: a.id, ligar: !a.ativo })}
                      className={'cartao min-h-24 min-w-0 border-2 text-left transition-colors ' + (a.ativo ? 'border-amarelo bg-amarelo/10' : 'border-borda')}>
                      <span className="flex items-center justify-between gap-1">
                        <Icone size={24} aria-hidden="true" className={a.ativo ? 'text-amarelo' : 'text-suave'} />
                        {a.automatico ? <Lock size={16} aria-hidden="true" className="text-suave" /> : <span aria-hidden="true" className={'inline-flex w-10 rounded-full p-0.5 ' + (a.ativo ? 'justify-end bg-amarelo' : 'justify-start bg-fundo-2')}><span className={'size-4 rounded-full ' + (a.ativo ? 'bg-white' : 'bg-suave')} /></span>}
                      </span>
                      <strong className="mt-2 block leading-tight">{a.nome}</strong>
                      <span className="text-sm font-semibold text-suave">{a.automatico ? 'Sempre ligado' : a.ativo ? 'Ligado' : 'Desligado'} · {a.watts} W</span>
                    </button>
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
          {aviso && <p role="status" className="mt-2 text-sm font-semibold">{aviso}</p>}
          <button className="botao mt-3 min-h-12 w-full border-2 border-marca text-marca" disabled={!kwh || pendente || Boolean(erro)} onClick={() => comando('finalizar')}>
            <FileText size={20} aria-hidden="true" /> Finalizar o mês
          </button>
        </section>
        <p className="mt-3 text-sm text-suave">{numero(kwh, 1)} kWh · na casa, cada segundo real conta como 1 minuto</p>
      </>}
    </Tela>
  )
}
