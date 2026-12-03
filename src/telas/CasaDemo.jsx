import { chaveSessao } from '../lib/armazenamento'
import { useEffect, useRef, useState } from 'react'
import { chamar } from '../lib/apiCasaDemo.js'
import { FileText, Play } from 'lucide-react'
import { iconeDoAparelho } from '../components/IconeAparelho.jsx'
import Tela from '../components/Tela.jsx'
import { comodos, consumoDaSessao } from '../lib/casaDemo.js'

const numero = (n, casas = 2) => n.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas })
const dinheiro = n => 'R$ ' + numero(n)
const botao = 'botao min-h-11 border border-borda bg-fundo-2 px-4'
const avancos = [[1, '1 hora'], [24, '1 dia'], [720, '30 dias']]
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
  const [comodo, setComodo] = useState(null)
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
        setEstado(atual => !atual || resultado.agora >= atual.agora ? resultado : atual)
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
    if (pendente) return
    setPendente(true)
    try {
      const resultado = await chamar({ acao, codigo: convite, celular: celular.current, ...dados })
      setEstado(atual => !atual || resultado.agora >= atual.agora ? resultado : atual)
      setErro('')
      if (acao === 'avancar') setAviso('Consumo adicionado à conta da sessão.')
      if (acao === 'finalizar') setAviso('Mês fechado. O relatório abriu no computador e a conta deste mês começou do zero.')
    } catch (e) {
      setAviso(e.name === 'TimeoutError' || e instanceof TypeError ? 'Confira o último comando confirmado ao reconectar antes de repetir.' : '')
      setErro(e.message)
      if (convite && [403, 410].includes(e.status)) setEstado(null)
    } finally {
      setPendente(false)
    }
  }

  const consumo = estado && consumoDaSessao(estado)
  const { kwh, watts, custo } = consumo ?? {}
  const relogio = Math.floor(estado?.minuto ?? 0)
  const quantidade = consumo?.ligados.length ?? 0
  const acao = estado?.ultimaAcao
  const visiveis = consumo?.itens.filter(a => comodo === null || (comodo === 'ligados' ? a.ativo : a.comodo === comodo))

  return (
    <Tela titulo="Minha casa" subtitulo="Controle remoto · homologação" ampla>
      {erro && <p role="alert" className="cartao mb-3">{erro}</p>}
      {!estado && !erro && <p role="status">Conectando à casa…</p>}
      {estado && <>
        <header className="cartao mb-4">
          <h2 className="font-black">Avançar o tempo</h2>
          <p className="mb-2 text-sm text-suave">{quantidade} ligados · {numero(watts, 0)} W. Cada avanço mantém esses aparelhos na potência indicada.</p>
          <div className="grid grid-cols-3 gap-2">{avancos.map(([horas, texto], i) =>
            <button key={horas} className="botao min-h-12 flex-col gap-1 bg-marca px-1 text-sobre-marca disabled:opacity-50" disabled={!quantidade || pendente || Boolean(erro)} onClick={() => comando('avancar',{horas})}>
              <span aria-hidden="true" className="flex -space-x-1">{Array.from({length: i+1}, (_, j) => <Play key={j} size={13} fill="currentColor"/>)}</span>{texto}
            </button>)}</div>
          <p className="mt-2 text-sm font-bold">Conta da sessão · {dinheiro(custo)}</p>
          <button className="botao mt-3 min-h-12 w-full border-2 border-marca text-marca" disabled={!kwh || pendente || Boolean(erro)} onClick={() => comando('finalizar')}>
            <FileText size={20} aria-hidden="true" /> Finalizar mês e ver o relatório
          </button>
          {acao?.tipo === 'avanco' && <p className="text-sm text-suave">Último avanço confirmado · {acao.horas} h</p>}
        </header>
        {aviso && <p role="status" className="mb-2 text-sm">{aviso}</p>}
        <section className="min-w-0">
            <nav aria-label="Filtrar aparelhos" className="mb-3 flex gap-2 overflow-x-auto pb-1">{[null, 'ligados', ...comodos.map((_,i)=>i)].map(i =>
              <button key={i ?? 'todos'} aria-pressed={comodo === i} onClick={() => setComodo(i)} className={botao + ' shrink-0 ' + (comodo === i ? ' text-marca font-black' : '')}>{i === 'ligados' ? `Ligados (${quantidade})` : comodos[i]?.nome ?? 'Todos'}</button>)}</nav>
            {!visiveis.length && <p>Todos os aparelhos estão desligados.</p>}
            <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">{visiveis.map(a => {
              const Icone = iconeDoAparelho(a.nome)
              return (
              <button key={a.id} aria-pressed={a.ativo} disabled={pendente || Boolean(erro)} onClick={() => comando('alternar',{id:a.id,ligar:!a.ativo})}
                className={'cartao min-w-0 text-left border-2 transition-colors ' + (a.ativo ? 'border-marca bg-marca/10' : 'border-borda')}>
                <span className="flex items-center justify-between gap-1"><Icone size={22} aria-hidden="true" className={a.ativo ? 'text-marca' : 'text-suave'}/>
                  <span aria-hidden="true" className={'inline-flex w-10 rounded-full border p-0.5 ' + (a.ativo ? 'justify-end bg-marca' : 'justify-start bg-fundo-2')}><span className={'size-4 rounded-full ' + (a.ativo ? 'bg-white' : 'bg-suave')}/></span>
                </span>
                <strong className="mt-2 block">{a.nome}</strong><small>{comodos[a.comodo].nome}</small>
                <span className="mt-2 block font-bold">{a.ativo ? 'Ligado' : 'Desligado'} · {a.watts} W</span>
              </button>)})}</div>
        </section>
        <p className="mt-3 text-sm text-suave">{numero(kwh < 1 ? kwh * 1000 : kwh, 2)} {kwh < 1 ? 'Wh' : 'kWh'} · {relogio} min simulados · 1 s real = 1 min simulado</p>
      </>}
    </Tela>
  )
}
