import Tela from '../components/Tela.jsx'
import MapaEnergia from '../components/MapaEnergia.jsx'

// Caminho da energia: um só mapa mostra de onde a energia vem e onde o dinheiro da conta fica
export default function Caminho() {
  return (
    <Tela ampla titulo="Caminho da energia" subtitulo="De onde vem a sua energia e para onde vai o seu dinheiro (simulação)" voltar="inicio">
      <MapaEnergia />
    </Tela>
  )
}
