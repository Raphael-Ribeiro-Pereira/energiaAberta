import { useEffect } from 'react'
import { useApp } from './estado.jsx'
import Topo from './components/Topo.jsx'
import Navegacao from './components/Navegacao.jsx'
import BoasVindas from './telas/BoasVindas.jsx'
import ModoDemo from './telas/ModoDemo.jsx'
import Inicio from './telas/Inicio.jsx'
import Entrar from './telas/Entrar.jsx'
import Tutorial from './telas/Tutorial.jsx'
import Comodos from './telas/Comodos.jsx'
import Conta from './telas/Conta.jsx'
import Mais from './telas/Mais.jsx'
import Caminho from './telas/Caminho.jsx'
import Comparador from './telas/Comparador.jsx'
import Empresas from './telas/Empresas.jsx'
import MinhaCasa from './telas/MinhaCasa.jsx'
import Sensor from './telas/Sensor.jsx'
import CasaDemo from './telas/CasaDemo.jsx'
import ConectarControle from './telas/ConectarControle.jsx'
import Interesse from './telas/Interesse.jsx'
import Relatorio, { RelatorioMes } from './telas/Relatorio.jsx'

// Cada endereço (#/nome) abre uma tela
const telas = {
  inicio: Inicio,
  aparelhos: Comodos, // os aparelhos agora ficam dentro de Cômodos
  comodos: Comodos,
  conta: Conta,
  mais: Mais,
  caminho: Caminho,
  comparador: Comparador,
  empresas: Empresas,
  casa: MinhaCasa,
  sensor: Sensor,
  interesse: Interesse,
  'casa-demo': ConectarControle,
  relatorio: Relatorio,
  'relatorio-mes': RelatorioMes,
}

export default function App() {
  const { tela, modo, usuario, tutorial } = useApp()
  const TelaAtual = telas[tela] ?? Inicio

  // Ao trocar de tela, volta para o topo
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [tela])

  // Ordem da primeira vez: entrar/cadastrar → tutorial → escolher Simples ou Completo
  const convite = new URLSearchParams(location.search).get('controle')
  if (convite) return <CasaDemo convite={convite} />
  if (!usuario) return <Entrar />
  return (
    <>
      {/* no PC, abre espaço para o menu lateral */}
      <div className="md:pl-24">
        <Topo />
        <TelaAtual key={tela} />
      </div>
      <Navegacao />
      <ModoDemo />
      {tutorial ? <Tutorial /> : modo === null && <BoasVindas />}
    </>
  )
}
