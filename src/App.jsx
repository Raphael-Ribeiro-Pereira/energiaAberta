import { useEffect } from 'react'
import { useApp } from './estado.jsx'
import Topo from './components/Topo.jsx'
import Navegacao from './components/Navegacao.jsx'
import Aviso from './components/Aviso.jsx'
import BoasVindas from './telas/BoasVindas.jsx'
import ModoDemo from './telas/ModoDemo.jsx'
import Inicio from './telas/Inicio.jsx'
import Aparelhos from './telas/Aparelhos.jsx'
import Comodos from './telas/Comodos.jsx'
import Conta from './telas/Conta.jsx'
import Mais from './telas/Mais.jsx'
import Alertas from './telas/Alertas.jsx'
import Caminho from './telas/Caminho.jsx'
import Comparador from './telas/Comparador.jsx'
import Sensor from './telas/Sensor.jsx'
import Interesse from './telas/Interesse.jsx'

// Cada endereço (#/nome) abre uma tela
const telas = {
  inicio: Inicio,
  aparelhos: Aparelhos,
  comodos: Comodos,
  conta: Conta,
  mais: Mais,
  alertas: Alertas,
  caminho: Caminho,
  comparador: Comparador,
  sensor: Sensor,
  interesse: Interesse,
}

export default function App() {
  const { tela, modo } = useApp()
  const TelaAtual = telas[tela] ?? Inicio

  // Ao trocar de tela, volta para o topo
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [tela])

  return (
    <>
      <Topo />
      <TelaAtual key={tela} />
      <Navegacao />
      <Aviso />
      <ModoDemo />
      {modo === null && <BoasVindas />}
    </>
  )
}
