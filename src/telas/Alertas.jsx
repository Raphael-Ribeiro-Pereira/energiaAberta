import { useState } from 'react'
import { ChevronDown, FlaskConical, Info, TriangleAlert, Zap } from 'lucide-react'
import { useApp } from '../estado.jsx'
import Tela from '../components/Tela.jsx'
import { iconeDaCor } from '../components/LinhaAparelho.jsx'

const NIVEIS = {
  alto: { Icone: TriangleAlert, cor: 'var(--laranja)', nome: 'Importante' },
  atencao: { Icone: Zap, cor: 'var(--amarelo)', nome: 'Atenção' },
  info: { Icone: Info, cor: 'var(--ciano)', nome: 'Dica' },
}

// Alertas de consumo fora do padrão. Recurso [a validar] com usuários.
export default function Alertas() {
  const { alertas, simularAlerta } = useApp()
  const [abertoId, setAbertoId] = useState(null)

  return (
    <Tela
      titulo="Alertas"
      subtitulo="O app avisa quando algo foge do normal da sua casa"
      voltar="inicio"
      extra={
        <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-dashed border-amarelo px-3 py-1 text-sm font-black">
          <FlaskConical size={16} aria-hidden="true" /> a validar
        </span>
      }
    >
      <button onClick={simularAlerta} className="botao mb-4 w-full bg-amarelo py-4 text-xl text-[#1E2226] shadow-[0_8px_24px_-10px_var(--amarelo)]">
        <Zap size={26} aria-hidden="true" fill="currentColor" /> Simular alerta agora
      </button>

      <ul className="space-y-3">
        {alertas.map((a) => {
          const nivel = NIVEIS[a.nivel] ?? NIVEIS.info
          const aberto = abertoId === a.id
          return (
            <li key={a.id} className={`cartao p-0 ${a.novo ? 'animate-entrar border-2 border-amarelo' : ''}`}>
              <button onClick={() => setAbertoId(aberto ? null : a.id)} aria-expanded={aberto} className="flex w-full items-start gap-3 p-4 text-left">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl" style={{ background: `color-mix(in srgb, ${nivel.cor} 20%, transparent)`, color: iconeDaCor(nivel.cor) }}>
                  <nivel.Icone size={26} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2 text-sm font-black text-suave">
                    {a.novo && <span className="rounded-full bg-laranja px-2 py-0.5 text-xs text-sobre-marca">NOVO</span>}
                    {nivel.nome} · {a.quando}
                  </span>
                  <span className="block text-lg leading-snug font-extrabold">{a.titulo}</span>
                  <span className="block font-semibold text-suave">{a.humor}</span>
                </span>
                <ChevronDown aria-hidden="true" className={`mt-1 shrink-0 text-suave transition-transform ${aberto ? 'rotate-180' : ''}`} />
              </button>
              {aberto && (
                <div className="animate-entrar space-y-2 px-4 pb-4 font-semibold">
                  <p>{a.texto}</p>
                  <p className="rounded-2xl bg-fundo-2 p-3">
                    <b>O que fazer:</b> {a.acao}
                  </p>
                </div>
              )}
            </li>
          )
        })}
      </ul>
      <p className="mt-4 text-sm font-semibold text-suave">Alertas simulados para demonstrar a ideia. Os reais dependeriam do sensor instalado.</p>
    </Tela>
  )
}
