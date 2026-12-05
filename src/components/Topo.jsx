import { useRef } from 'react'
import { Info, Power } from 'lucide-react'
import { useApp } from '../estado.jsx'
import Logo from './Logo.jsx'

// Cabeçalho fixo: logo, ajustes e a faixa de dados de demonstração
export default function Topo() {
  const { ir, abrirDemo, tela, modoDados, inicioAoVivo, tema, alternarTema } = useApp()
  const toques = useRef([])

  // 1 toque no logo: volta ao início. 3 toques rápidos: abre o modo demonstração (escondido).
  function tocarLogo() {
    const agora = Date.now()
    toques.current = [...toques.current.filter((t) => agora - t < 900), agora]
    if (toques.current.length >= 3) {
      toques.current = []
      abrirDemo()
    } else if (tela !== 'inicio') ir('inicio')
  }

  return (
    <header className="sticky top-0 z-40 bg-fundo/90 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="mx-auto flex max-w-xl items-center gap-2 px-3 py-1.5 md:max-w-6xl md:px-8">
        <button onClick={tocarLogo} aria-label="Energia Aberta: ir para o início" className="flex items-center gap-2 rounded-2xl p-1 select-none">
          <Logo tamanho={46} />
          <span className="text-left text-[1.3rem] leading-[1.05] font-black text-[var(--logo-porta)] dark:text-texto">
            Energia
            <br />
            Aberta
          </span>
        </button>
        <div className="ml-auto flex items-center gap-1.5">
          {/* "interruptor": apaga a luz (tema escuro) ou acende (claro) */}
          <button onClick={alternarTema} aria-pressed={tema === 'claro'} aria-label={tema === 'escuro' ? 'Acender a luz (tema claro)' : 'Apagar a luz (tema escuro)'} title="Claro / escuro" className="grid size-12 place-items-center rounded-full hover:bg-fundo-2">
            <Power size={27} aria-hidden="true" className={tema === 'claro' ? 'text-laranja' : ''} />
          </button>
        </div>
      </div>
      <p className="flex items-center justify-center gap-1.5 border-y border-borda bg-amarelo/15 py-1 text-sm font-bold">
        <Info size={15} aria-hidden="true" /> {tela === 'casa-demo' || (['inicio', 'relatorio-mes'].includes(tela) && inicioAoVivo) ? 'Homologação · conta dos aparelhos controlados' : tela === 'caminho' ? 'Rota e fatura didáticas' : modoDados === 'casa' ? 'Seus dados · estimativa, não é a fatura oficial' : 'Dados de demonstração · valores fictícios'}
      </p>
    </header>
  )
}
