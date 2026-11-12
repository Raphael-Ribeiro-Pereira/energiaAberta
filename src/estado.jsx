// Estado global do app: tela atual, tema, modo, alertas, dados simulados...
// Fica em memória; só as preferências são salvas no navegador.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { ler, limparTudo, salvar } from './lib/armazenamento'
import { aparelhos, calcular, TARIFA } from './lib/simulador'
import { brl } from './lib/formato'
import modelos from './data/alertas.json'

const Contexto = createContext(null)
export const useApp = () => useContext(Contexto)

// Lê a tela do endereço: "#/sensor" → { tela: "sensor", sub: "" }
function lerEndereco() {
  const [tela, sub = ''] = location.hash.replace(/^#\/?/, '').split('/')
  return { tela: tela || 'inicio', sub }
}
const temaDoSistema = () => (matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro')
const alertasIniciais = () => modelos.historico.map((a) => ({ ...a, novo: false }))

export function Provedor({ children }) {
  const [endereco, setEndereco] = useState(lerEndereco)
  const [tema, setTema] = useState(() => ler('tema', temaDoSistema()))
  const [modo, setModo] = useState(() => ler('modo', null)) // null = ainda não escolheu (mostra as boas-vindas)
  const [textoGrande, setTextoGrande] = useState(() => ler('textoGrande', false))
  const [sensor, setSensor] = useState(() => ler('sensor', false))
  const [interesses, setInteresses] = useState(() => ler('interesses', []))
  // Conta do protótipo: só nome e e-mail, salvos neste aparelho. A senha nunca é guardada.
  const [usuario, setUsuario] = useState(() => ler('usuario', null))
  const [tutorial, setTutorial] = useState(false)
  const [calor, setCalor] = useState(false)
  const [alertas, setAlertas] = useState(alertasIniciais)
  const [aviso, setAviso] = useState(null) // o alerta que aparece no topo da tela
  const [demoAberto, setDemoAberto] = useState(false)
  const proximoAlerta = useRef(0)

  // Navegação pelo "#" do endereço: assim o botão Voltar do celular funciona
  useEffect(() => {
    const mudou = () => setEndereco(lerEndereco())
    addEventListener('hashchange', mudou)
    return () => removeEventListener('hashchange', mudou)
  }, [])
  // trocar = true: substitui a tela atual no histórico (ex.: abas dentro da mesma tela)
  const ir = useCallback((destino, trocar = false) => {
    if (trocar) location.replace('#/' + destino)
    else location.hash = '/' + destino
  }, [])

  // Aplica e salva as preferências
  useEffect(() => {
    document.documentElement.classList.toggle('dark', tema === 'escuro')
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', tema === 'escuro' ? '#0E1113' : '#01617B')
    salvar('tema', tema)
  }, [tema])
  useEffect(() => {
    document.documentElement.classList.toggle('texto-grande', textoGrande)
    salvar('textoGrande', textoGrande)
  }, [textoGrande])
  useEffect(() => {
    salvar('modo', modo)
  }, [modo])
  useEffect(() => {
    salvar('sensor', sensor)
  }, [sensor])
  useEffect(() => {
    salvar('usuario', usuario)
  }, [usuario])
  useEffect(() => {
    salvar('interesses', interesses)
  }, [interesses])

  // Dados simulados: só recalcula quando liga/desliga o "dia de calor"
  const dados = useMemo(() => calcular({ calor }), [calor])
  const dadosSemCalor = useMemo(() => calcular(), [])

  // ----- Alertas -----
  const mostrarAlerta = useCallback((modelo) => {
    const alerta = { ...modelo, id: 'a' + Date.now(), quando: 'agora', novo: true }
    setAlertas((lista) => [alerta, ...lista])
    setAviso(alerta)
  }, [])

  // "Simular alerta agora": usa os modelos de data/alertas.json, um de cada vez
  const simularAlerta = useCallback(() => {
    const modelo = modelos.aoVivo[proximoAlerta.current++ % modelos.aoVivo.length]
    const ap = aparelhos.find((a) => a.id === modelo.aparelho)
    const custo = ap && modelo.minutos ? brl((ap.potenciaW / 1000) * (modelo.minutos / 60) * TARIFA) : ''
    mostrarAlerta({ ...modelo, texto: modelo.texto.replace('{custo}', custo) })
  }, [mostrarAlerta])

  // O aviso some sozinho depois de 7 segundos, menos o importante: esse fica até a pessoa fechar
  useEffect(() => {
    if (!aviso || aviso.nivel === 'alto') return
    const t = setTimeout(() => setAviso(null), 7000)
    return () => clearTimeout(t)
  }, [aviso])

  const marcarLidos = useCallback(() => setAlertas((lista) => lista.map((a) => ({ ...a, novo: false }))), [])

  // Ao sair da tela de alertas, eles contam como lidos
  const telaAnterior = useRef(endereco.tela)
  useEffect(() => {
    if (telaAnterior.current === 'alertas' && endereco.tela !== 'alertas') marcarLidos()
    telaAnterior.current = endereco.tela
  }, [endereco.tela, marcarLidos])

  const alternarCalor = () => {
    if (!calor) mostrarAlerta(modelos.calor)
    setCalor(!calor)
  }

  // Volta tudo ao começo (apaga também os interessados salvos neste aparelho)
  const resetar = () => {
    limparTudo()
    setUsuario(null)
    setTutorial(false)
    setTema(temaDoSistema())
    setModo(null)
    setTextoGrande(false)
    setSensor(false)
    setInteresses([])
    setCalor(false)
    setAlertas(alertasIniciais())
    setAviso(null)
    setDemoAberto(false)
    proximoAlerta.current = 0
    ir('inicio')
  }

  const valor = {
    tela: endereco.tela,
    sub: endereco.sub,
    ir,
    tema,
    setTema,
    modo,
    setModo,
    usuario,
    // novo = true: conta recém-criada, então começa pelo tutorial
    entrar: (conta, novo) => {
      setUsuario(conta)
      setTutorial(novo)
      ir('inicio', true)
    },
    sair: () => setUsuario(null),
    tutorial,
    setTutorial,
    textoGrande,
    setTextoGrande,
    sensor,
    setSensor,
    interesses,
    setInteresses,
    calor,
    alternarCalor,
    dados,
    dadosSemCalor,
    alertas,
    naoLidos: alertas.filter((a) => a.novo).length,
    simularAlerta,
    aviso,
    fecharAviso: () => setAviso(null),
    demoAberto,
    abrirDemo: () => setDemoAberto(true),
    fecharDemo: () => setDemoAberto(false),
    resetar,
  }
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>
}
