import Tela from '../components/Tela.jsx'
import RelatorioTroca from '../components/RelatorioTroca.jsx'

// Aberta pelo botão "Dá pra pagar menos?" da Conta: a conta do mês em outras empresas + relatório de 3 meses
export default function Empresas() {
  return (
    <Tela ampla titulo="Dá pra pagar menos?" subtitulo="Sua conta em outras empresas e o relatório de 3 meses. Empresas fictícias." voltar="conta">
      <RelatorioTroca />
    </Tela>
  )
}
