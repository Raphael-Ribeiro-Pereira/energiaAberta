import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import Tela from '../components/Tela.jsx'
import { aparelhos, comodos, mesSimulado, tarifa } from '../lib/casaDemo.js'

const numero = (n, casas = 2) => n.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas })
const dinheiro = n => 'R$ ' + numero(n)
const botao = 'botao min-h-11 border border-borda bg-fundo-2 px-4'
const cenarios = [['intenso', 'Uso intenso'], ['fora', 'Mais uso fora de ponta'], ['economico', 'Uso econômico']]

function idCelular(convite) {
  const nome = 'ea:controle:' + convite
  let id = sessionStorage.getItem(nome)
  if (!id) {
    id = Array.from(crypto.getRandomValues(new Uint8Array(24)), n => n.toString(16).padStart(2, '0')).join('')
    sessionStorage.setItem(nome, id)
  }
  return id
}

export default function CasaDemo({ convite }) {
  const chave = useRef(sessionStorage.getItem('ea:casa-demo'))
  const celular = useRef(null)
  const ocupado = useRef(false)
  const [estado, setEstado] = useState(null)
  const [erro, setErro] = useState('')
  const [pendente, setPendente] = useState(false)
  const [comodo, setComodo] = useState(null)
  const [cenario, setCenario] = useState(null)
  const [endereco, setEndereco] = useState('')
  const [qr, setQr] = useState('')
  const [qrErro, setQrErro] = useState('')

  useEffect(() => {
    let ativo = true
    let entrou = false
    let intervalo
    let abortador
    const buscar = async () => {
      if (ocupado.current) return
      ocupado.current = true
      abortador = new AbortController()
      try {
        if (convite && !celular.current) celular.current = idCelular(convite)
        const acao = convite ? (entrou ? 'estado' : 'entrar') : (chave.current ? 'estado' : 'criar')
        const resultado = await chamar({ acao, chave: convite ? undefined : chave.current, codigo: convite, celular: celular.current }, abortador.signal)
        if (!ativo) return
        if (resultado.chave) {
          chave.current = resultado.chave
          sessionStorage.setItem('ea:casa-demo', resultado.chave)
        }
        entrou = true
        setEstado(atual => !atual || resultado.agora >= atual.agora ? resultado : atual)
        setErro('')
      } catch (e) {
        if (!ativo) return
        if (!convite && e.status === 410) chave.current = null
        else {
          setErro(e.message)
          if ([403, 410].includes(e.status)) {
            setEstado(null)
            clearInterval(intervalo)
          }
        }
      } finally {
        ocupado.current = false
      }
    }
    intervalo = setInterval(buscar, 1000)
    buscar()
    return () => {
      ativo = false
      clearInterval(intervalo)
      abortador?.abort()
    }
  }, [convite])

  async function comando(acao, dados = {}) {
    if (pendente) return
    setPendente(true)
    try {
      const resultado = await chamar({ acao, chave: convite ? undefined : chave.current, codigo: convite, celular: celular.current, ...dados })
      setEstado(atual => !atual || resultado.agora >= atual.agora ? resultado : atual)
      setErro('')
      if (acao === 'reiniciar') setCenario(null)
    } catch (e) {
      setErro(e.message)
      if (convite && [403, 410].includes(e.status)) setEstado(null)
    } finally {
      setPendente(false)
    }
  }

  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
  const ip = endereco || estado?.ips?.[0]
  const base = local && ip ? location.protocol + '//' + ip + (location.port ? ':' + location.port : '') : location.origin
  const link = estado?.codigo ? base + location.pathname + '?controle=' + estado.codigo : ''
  useEffect(() => {
    let ativo = true
    setQr('')
    setQrErro('')
    if (link) QRCode.toDataURL(link, { width: 240, margin: 3 })
      .then(url => { if (ativo) setQr(url) })
      .catch(() => { if (ativo) setQrErro('Use o link do convite abaixo.') })
    return () => { ativo = false }
  }, [link])

  const uso = estado?.aparelhos ?? []
  const ligado = id => uso.find(a => a.id === id)?.ativo ?? false
  const kwh = uso.reduce((total, a) => total + a.kwh, 0)
  const watts = aparelhos.reduce((total, a) => total + (ligado(a.id) ? a.watts : 0), 0)
  const segundos = Math.max(0, Math.ceil(((estado?.expiraEm ?? 0) - (estado?.agora ?? 0)) / 1000))
  const relogio = Math.floor(estado?.minuto ?? 0)
  const atual = comodos[comodo]

  return (
    <Tela titulo={convite ? 'Controle da casa' : 'Controle remoto da casa'} subtitulo="Casa de demonstração" ampla voltar={convite ? undefined : 'mais'}>
      {erro && <p role="alert" className="cartao mb-3">{erro}</p>}
      {!estado && !erro && <p role="status">Conectando à casa…</p>}
      {estado && (
        <div className="grid gap-4 md:grid-cols-[1fr_19rem]">
          <section className="cartao min-w-0">
            {atual ? (
              <>
                <button className={botao} onClick={() => setComodo(null)}>← Planta da casa</button>
                <div className="my-4 flex items-center gap-3">
                  <span className="text-4xl" aria-hidden="true">{atual.icone}</span>
                  <h2 className="text-2xl font-black">{atual.nome}</h2>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {aparelhos.filter(a => a.comodo === comodo).map(a => (
                    <button key={a.id} className={`min-w-0 rounded-xl border-2 p-3 text-left ${ligado(a.id) ? 'border-marca bg-fundo-2' : 'border-borda'}`}
                      disabled={pendente || a.automatico || Boolean(erro)} aria-pressed={ligado(a.id)}
                      onClick={() => comando('alternar', { id: a.id, ligar: !ligado(a.id) })}>
                      <strong className="block break-words">{a.nome}</strong>
                      <span className="block text-sm text-suave">{a.automatico ? (ligado(a.id) ? 'Compressor ativo' : 'Em repouso') : (ligado(a.id) ? 'Ligado' : 'Desligado')} · {ligado(a.id) ? a.watts : 0} W</span>
                      <span className="block text-xs text-suave">{a.sessao ? a.sessao + ' min por sessão' : a.automatico ? 'Modo automático' : a.watts + ' W em uso'}</span>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-1 rounded-2xl border-4 border-borda bg-borda p-1">
                {comodos.map((c, indice) => (
                  <button key={c.nome} onClick={() => setComodo(indice)}
                    className={`flex min-h-28 flex-col items-center justify-center gap-1 rounded-xl bg-fundo-2 p-2 ${indice === 4 ? 'col-span-2' : ''}`}>
                    <span className="text-4xl" aria-hidden="true">{c.icone}</span>
                    <strong>{c.nome}</strong>
                    <span className="text-sm text-suave">{aparelhos.filter(a => a.comodo === indice && ligado(a.id)).reduce((s, a) => s + a.watts, 0)} W agora</span>
                  </button>
                ))}
              </div>
            )}
            {!convite && (
              <details className="mt-4 rounded-xl border border-borda p-3">
                <summary className="cursor-pointer font-extrabold">Simular um mês</summary>
                <p className="my-2 text-sm text-suave">30 dias de hábitos fictícios. Horário de ponta a R$ 1,45/kWh e fora de ponta a R$ 0,80/kWh.</p>
                <div className="flex flex-wrap gap-2">
                  {cenarios.map(([id, nome]) => <button key={id} className={botao} aria-pressed={cenario === id} onClick={() => setCenario(id)}>{nome}</button>)}
                </div>
                {cenario && <p className="mt-3 text-sm"><strong>{cenarios.find(([id]) => id === cenario)[1]}</strong> · {numero(mesSimulado(cenario).kwh)} kWh · {dinheiro(mesSimulado(cenario).custo)}. Uso habitual: {numero(mesSimulado('habitual').kwh)} kWh · {dinheiro(mesSimulado('habitual').custo)}.</p>}
              </details>
            )}
          </section>
          <aside className="space-y-4">
            <section className="cartao">
              <h2 className="text-xl font-black">Consumo ao vivo</h2>
              <p className="text-sm text-suave">1 segundo real = 1 minuto simulado</p>
              <p className="text-sm text-suave">{relogio} min simulados</p>
              <dl className="mt-3 grid grid-cols-3 gap-2 md:grid-cols-1">
                <div><dt className="text-sm text-suave">Potência agora</dt><dd className="font-black">{numero(watts, 0)} W</dd></div>
                <div><dt className="text-sm text-suave">Acumulado</dt><dd className="font-black">{numero(kwh, 3)} kWh</dd></div>
                <div><dt className="text-sm text-suave">Custo estimado</dt><dd className="font-black">{dinheiro(kwh * tarifa)}</dd></div>
              </dl>
              <p className="mt-2 text-xs text-suave">Tarifa fictícia de {dinheiro(tarifa)}/kWh.</p>
            </section>
            {!convite && <section className="cartao space-y-3">
              {!link ? <button className={botao} disabled={pendente} onClick={() => comando('convidar')}>Conectar celular</button> : (
                <>
                  <p className="font-extrabold">{estado.conectado ? 'Celular conectado' : 'Escaneie com a câmera'}</p>
                  <p>Convite válido por {Math.floor(segundos / 60)}:{String(segundos % 60).padStart(2, '0')}</p>
                  {local && estado.ips?.length > 1 && (
                    <label className="block text-sm">Rede do computador
                      <select className="block w-full rounded-lg border border-borda bg-fundo-2 p-2" value={ip} onChange={e => setEndereco(e.target.value)}>
                        {estado.ips.map(valor => <option key={valor}>{valor}</option>)}
                      </select>
                    </label>
                  )}
                  {qr && <img width="240" height="240" className="max-w-full rounded-lg" src={qr} alt="QR code para entrar no controle da casa" />}
                  {qrErro && <p>{qrErro}</p>}
                  <a className="block text-marca underline" href={link} target="_blank" rel="noreferrer">Abrir link do convite</a>
                  {local && <p className="text-sm text-suave">Use a mesma rede Wi-Fi no computador e no celular.</p>}
                  <button className={botao} disabled={pendente} onClick={() => comando('encerrar')}>Encerrar sessão</button>
                </>
              )}
              <button className={botao} disabled={pendente} onClick={() => {
                if (window.confirm('Zerar o consumo e desligar os aparelhos da demonstração?')) comando('reiniciar')
              }}>Reiniciar casa</button>
            </section>}
          </aside>
        </div>
      )}
    </Tela>
  )
}

async function chamar(dados, signal) {
  const resposta = await fetch('/api/casa-demo', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados),
    signal,
  })
  const json = await resposta.json().catch(() => null)
  if (!resposta.ok || !json) {
    const erro = new Error(json?.erro ?? 'Servidor da demonstração indisponível. Use npm run celular na rede local.')
    erro.status = resposta.status
    throw erro
  }
  return json
}
