import { useApp } from '../estado.jsx'
import Tela from '../components/Tela.jsx'
import Segmentos from '../components/Segmentos.jsx'
import MapaEnergia from '../components/MapaEnergia.jsx'
import { PROPOSTAS } from '../components/CaminhoPropostas.jsx'

const OPCOES = [{ id: 'atual', nome: 'Atual' }, ...PROPOSTAS.map((_, i) => ({ id: String(i + 1), nome: String(i + 1) }))]

// Caminho da energia: o mapa atual + 5 propostas de layout em avaliação (#/caminho/1 … #/caminho/5)
export default function Caminho() {
  const { sub, ir } = useApp()
  const escolha = OPCOES.some((o) => o.id === sub) ? sub : '1'
  const proposta = PROPOSTAS[Number(escolha) - 1]

  return (
    <Tela ampla titulo="Caminho da energia" subtitulo="De onde vem a sua energia e para onde vai o seu dinheiro (simulação)" voltar="inicio">
      <div className="mb-4 rounded-2xl border-2 border-dashed border-borda p-3">
        <p className="mb-2 font-black">Propostas de layout (escolha uma)</p>
        <Segmentos cheio rotulo="Proposta de layout" opcoes={OPCOES} valor={escolha} aoMudar={(id) => ir(`caminho/${id}`, true)} />
        <p className="mt-2 font-semibold text-suave">
          {proposta ? (
            <>
              <b className="text-texto">
                {escolha}. {proposta.nome}:
              </b>{' '}
              {proposta.ideia}
            </>
          ) : (
            'O mapa de hoje, para comparar.'
          )}
        </p>
      </div>
      {proposta ? <proposta.Tela key={escolha} /> : <MapaEnergia />}
    </Tela>
  )
}
