// Estado global do app: tela atual, tema, modo, dados simulados...
// Fica em memória; só as preferências são salvas no navegador.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { apagar, ler, limparTudo, salvar } from './lib/armazenamento'
import { calcular } from './lib/simulador'
import { conferirCasa, dadosDaCasa, resultado } from './lib/casa'

const Contexto = createContext(null)
export const useApp = () => useContext(Contexto)

// Lê a tela do endereço: "#/sensor" → { tela: "sensor", sub: "" }
function lerEndereco() {
  const [tela, sub = ''] = location.hash.replace(/^#\/?/, '').split('/')
  return { tela: tela || 'inicio', sub }
}
const temaDoSistema = () => (matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro')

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
  // "Minha casa": dados digitados (null = nenhum) e qual conjunto o app mostra
  const [casa, setCasa] = useState(() => conferirCasa(ler('casa', null)))
  const [casaSalva, setCasaSalva] = useState(true)
  const [modoEscolhido, setModoDados] = useState(() => ler('modoDados', 'demo'))
  const [demoAberto, setDemoAberto] = useState(false)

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

  useEffect(() => {
    if (casa) setCasaSalva(salvar('casa', casa))
    else {
      apagar('casa')
      setCasaSalva(true)
    }
  }, [casa])
  useEffect(() => {
    salvar('modoDados', modoEscolhido)
  }, [modoEscolhido])

  // Sem conta e aparelhos completos, o app mostra a demonstração
  const modoDados = useMemo(() => (modoEscolhido === 'casa' && casa && resultado(casa).pronta ? 'casa' : 'demo'), [modoEscolhido, casa])
  const dados = useMemo(() => (modoDados === 'casa' ? dadosDaCasa(casa) : calcular({ calor })), [modoDados, casa, calor])
  const dadosSemCalor = useMemo(() => calcular(), [])

  const alternarCalor = () => setCalor(!calor)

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
    setModoDados('demo')
    setDemoAberto(false)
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
    casa,
    setCasa,
    casaSalva,
    modoDados,
    setModoDados,
    calor: calor && modoDados === 'demo',
    alternarCalor,
    dados,
    dadosSemCalor,
    demoAberto,
    abrirDemo: () => setDemoAberto(true),
    fecharDemo: () => setDemoAberto(false),
    resetar,
  }
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>
}
