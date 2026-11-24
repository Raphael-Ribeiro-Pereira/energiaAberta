import { useEffect } from 'react'
import { useApp } from './estado.jsx'
import Topo from './components/Topo.jsx'
import Navegacao from './components/Navegacao.jsx'
import Aviso from './components/Aviso.jsx'
import BoasVindas from './telas/BoasVindas.jsx'
import ModoDemo from './telas/ModoDemo.jsx'
import Inicio from './telas/Inicio.jsx'
import Entrar from './telas/Entrar.jsx'
import Tutorial from './telas/Tutorial.jsx'
import Comodos from './telas/Comodos.jsx'
import Conta from './telas/Conta.jsx'
import Mais from './telas/Mais.jsx'
import Alertas from './telas/Alertas.jsx'
import Caminho from './telas/Caminho.jsx'
import Comparador from './telas/Comparador.jsx'
import Empresas from './telas/Empresas.jsx'
import Sensor from './telas/Sensor.jsx'
import Interesse from './telas/Interesse.jsx'

// Cada endereço (#/nome) abre uma tela
const telas = {
  inicio: Inicio,
  aparelhos: Comodos, // os aparelhos agora ficam dentro de Cômodos
  comodos: Comodos,
  conta: Conta,
  mais: Mais,
  alertas: Alertas,
  caminho: Caminho,
  comparador: Comparador,
  empresas: Empresas,
  sensor: Sensor,
  interesse: Interesse,
}

export default function App() {
  const { tela, modo, usuario, tutorial } = useApp()
  const TelaAtual = telas[tela] ?? Inicio

  // Ao trocar de tela, volta para o topo
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [tela])

  // Ordem da primeira vez: entrar/cadastrar → tutorial → escolher Simples ou Completo
  if (!usuario) return <Entrar />
  return (
    <>
      {/* no PC, abre espaço para o menu lateral */}
      <div className="md:pl-24">
        <Topo />
        <TelaAtual key={tela} />
      </div>
      <Navegacao />
      <Aviso />
      <ModoDemo />
      {tutorial ? <Tutorial /> : modo === null && <BoasVindas />}
    </>
  )
}
