// Estado global do app: tela atual, tema, modo, dados simulados...
// Fica em memória; só as preferências são salvas no navegador.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { apagar, chaveSessao, ler, limparTudo, salvar } from './lib/armazenamento'
import { calcular } from './lib/simulador'
import { conferirCasa, dadosDaCasa, resultado } from './lib/casa'

const Contexto = createContext(null)
export const useApp = () => useContext(Contexto)

// Lê a tela do endereço: "#/sensor" → { tela: "sensor", sub: "" }
function lerEndereco() {
  const [tela, sub = ''] = location.hash.replace(/^#\/?/, '').split('/')
  return { tela: tela || 'inicio', sub }
}
function lerCasaAplicada() {
  // Perfis antigos guardavam só a casa e o modo selecionado.
  const antiga = ler('modoDados', 'demo') === 'casa' ? ler('casa', null) : null
  return conferirCasa(ler('casaAplicada', antiga))
}

export function Provedor({ children }) {
  const [chavePainel, atualizarChavePainel] = useState(() => ler('painel-remoto', chaveSessao('ea:inicio-ao-vivo') === 'sim' ? chaveSessao('ea:casa-demo') : ''))
  const vincularPainel = useCallback(chave => {
    salvar('painel-remoto', chave)
    chaveSessao('ea:inicio-ao-vivo', chave ? 'sim' : 'nao')
    if (chave) chaveSessao('ea:casa-demo', chave)
    atualizarChavePainel(chave)
  }, [])
  useEffect(() => {
    const sincronizar = evento => {
      if (evento.key === 'ea:painel-remoto' || evento.key === null) atualizarChavePainel(ler('painel-remoto', ''))
    }
    window.addEventListener('storage', sincronizar)
    return () => window.removeEventListener('storage', sincronizar)
  }, [])
  const [endereco, setEndereco] = useState(lerEndereco)
  const [tema, setTema] = useState(() => ler('tema', 'escuro'))
  const [modo, setModo] = useState(() => ler('modo', null)) // null = ainda não escolheu (mostra as boas-vindas)
  const [textoGrande, setTextoGrande] = useState(() => ler('textoGrande', false))
  const [sensor, setSensor] = useState(() => ler('sensor', false))
  // Nível de instalação do sensor: simples (1), medio (2), completo (3)
  const [nivel, setNivelSalvo] = useState(() => ler('nivel', 'simples'))
  const setNivel = (n) => { salvar('nivel', n); setNivelSalvo(n) }
  const [interesses, setInteresses] = useState(() => ler('interesses', []))
  // Conta do protótipo: só nome e e-mail, salvos neste aparelho. A senha nunca é guardada.
  const [usuario, setUsuario] = useState(() => ler('usuario', null))
  const [tutorial, setTutorial] = useState(false)
  const [calor, setCalor] = useState(false)
  // "Minha casa": dados digitados (null = nenhum) e qual conjunto o app mostra
  const perfilLocal = Boolean(usuario?.local || usuario?.email)
  const [casa, setCasa] = useState(() => { const u = ler('usuario', null); return u?.local || u?.email ? conferirCasa(ler('casa', null)) : null })
  const [casaAplicada, setCasaAplicada] = useState(() => { const u = ler('usuario', null); return u?.local || u?.email ? lerCasaAplicada() : null })
  const versaoLida = useRef(JSON.stringify(ler('casa', null)))
  const [conflito, setConflito] = useState(false)
  const [aplicadaSalva, setAplicadaSalva] = useState(true)
  const [dia, setDia] = useState(() => new Date().toDateString())
  useEffect(() => {
    const atualizar = () => setDia(new Date().toDateString())
    const timer = setInterval(atualizar, 30000)
    window.addEventListener('focus', atualizar)
    return () => { clearInterval(timer); window.removeEventListener('focus', atualizar) }
  }, [])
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
    if (!perfilLocal) return
    if (JSON.stringify(ler('casa', null)) !== versaoLida.current) {
      setConflito(true)
      setCasaSalva(false)
      return
    }
    if (casa) {
      const ok = salvar('casa', casa)
      if (ok) versaoLida.current = JSON.stringify(casa)
      setCasaSalva(ok)
    }
    else {
      apagar('casa')
      versaoLida.current = 'null'
      setCasaSalva(true)
    }
  }, [casa, perfilLocal])
  useEffect(() => {
    if (perfilLocal) setAplicadaSalva(salvar('casaAplicada', casaAplicada))
  }, [casaAplicada, perfilLocal])
  useEffect(() => {
    if (perfilLocal) salvar('modoDados', modoEscolhido)
  }, [modoEscolhido, perfilLocal])

  // Sem conta e aparelhos completos, o app mostra a demonstração
  // "Minha casa" saiu do app: sempre a casa de exemplo. shortcut: o resto do código de casa digitada ficou, apagar numa limpeza
  const modoDados = 'demo'
  const dados = useMemo(() => (modoDados === 'casa' ? dadosDaCasa(casaAplicada) : calcular({ calor })), [modoDados, casaAplicada, calor, dia])
  const dadosSemCalor = useMemo(() => calcular(), [dia])

  const alternarCalor = () => setCalor(!calor)

  // Volta tudo ao começo (apaga também os interessados salvos neste aparelho)
  const resetar = () => {
    vincularPainel('')
    chaveSessao('ea:casa-demo', '')
    limparTudo()
    setUsuario(null)
    setTutorial(false)
    setModo(null)
    setTextoGrande(false)
    setSensor(false)
    setInteresses([])
    setCasa(null)
    setCasaAplicada(null)
    setCalor(false)
    setModoDados('demo')
    setDemoAberto(false)
    ir('inicio')
  }

  const valor = {
    tela: endereco.tela,
    inicioAoVivo: Boolean(chavePainel), chavePainel, vincularPainel,
    sub: endereco.sub,
    ir,
    tema,
    alternarTema: () => setTema((x) => (x === 'escuro' ? 'claro' : 'escuro')),
    modo,
    setModo,
    usuario,
    // novo = true: conta recém-criada, então começa pelo tutorial
    entrar: (conta, novo) => {
      const local = conta.local || conta.email
      setCasa(local ? conferirCasa(ler('casa', null)) : null)
      setCasaAplicada(local ? lerCasaAplicada() : null)
      setModoDados(local ? ler('modoDados', 'demo') : 'demo')
      versaoLida.current = JSON.stringify(ler('casa', null))
      setConflito(false)
      setUsuario(conta)
      setTutorial(novo)
      if (novo) setSensor(false) // conta nova começa no nível 0
      ir('inicio', true)
    },
    sair: () => { vincularPainel(''); chaveSessao('ea:casa-demo', ''); setUsuario(null); setCasa(null); setCasaAplicada(null); setModoDados('demo') },
    tutorial,
    setTutorial,
    textoGrande,
    setTextoGrande,
    sensor,
    setSensor,
    nivel,
    setNivel,
    interesses,
    setInteresses,
    casa,
    setCasa,
    casaSalva, aplicadaSalva, casaAplicada, conflito,
    rascunhoAlterado: Boolean(casaAplicada) && JSON.stringify(casaAplicada) !== JSON.stringify(casa),
    modoDados,
    setModoDados: escolha => {
      vincularPainel('')
      if (escolha === 'casa' && casa && resultado(casa).pronta) setCasaAplicada(casa)
      setModoDados(escolha)
    },
    limparCasaAplicada: () => setCasaAplicada(null),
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
