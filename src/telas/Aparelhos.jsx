import { useState } from 'react'
import { Plug } from 'lucide-react'
import { useApp } from '../estado.jsx'
import Tela from '../components/Tela.jsx'
import Folha from '../components/Folha.jsx'
import LinhaAparelho from '../components/LinhaAparelho.jsx'
import DetalheAparelho from '../components/DetalheAparelho.jsx'

// Lista de aparelhos, do que mais gasta para o que menos gasta. Toque abre o detalhe.
export default function Aparelhos() {
  const { dados: d, modo } = useApp()
  const [abertoId, setAbertoId] = useState(null)
  const aberto = d.porAparelho.find((a) => a.id === abertoId)
  const ligados = d.porAparelho.filter((a) => a.ligado).length

  return (
    <Tela titulo="Aparelhos" subtitulo={`Quanto cada um deve custar em ${d.mesNome}`}>
      <div className="mb-3 flex flex-wrap gap-2 font-bold">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-fundo-2 px-3 py-1.5">
          <Plug size={18} aria-hidden="true" /> {d.porAparelho.length} aparelhos
        </span>
        <span className="inline-flex items-center gap-2 rounded-full bg-fundo-2 px-3 py-1.5">
          <span className="size-3 animate-pulsar rounded-full bg-amarelo" /> {ligados} ligados agora
        </span>
      </div>
      <ul className="cartao space-y-1 p-2">
        {d.porAparelho.map((ap) => (
          <li key={ap.id}>
            <LinhaAparelho ap={ap} mostrarKwh={modo === 'completo'} aoTocar={() => setAbertoId(ap.id)} />
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm font-semibold text-suave">Estimativa com tarifa de exemplo: R$ 1,00 por kWh.</p>
      <Folha aberta={!!aberto} aoFechar={() => setAbertoId(null)} titulo={aberto?.nomeCompleto ?? aberto?.nome}>
        {aberto && <DetalheAparelho ap={aberto} />}
      </Folha>
    </Tela>
  )
}
