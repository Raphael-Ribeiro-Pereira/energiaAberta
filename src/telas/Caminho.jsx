import Tela from '../components/Tela.jsx'
import RotaDoDinheiro from '../components/RotaDoDinheiro.jsx'

// Aberto pelo botão "Veja de onde vem a sua energia", dentro da Conta
export default function Caminho() {
  return (
    <Tela ampla titulo="De onde vem a sua energia" subtitulo="Siga a moeda: em cada parada, um pedaço da sua conta fica para trás." voltar="conta">
      <RotaDoDinheiro />
    </Tela>
  )
}
