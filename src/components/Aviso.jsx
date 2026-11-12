import { Zap } from 'lucide-react'
import { useApp } from '../estado.jsx'
import Faisca from './Faisca.jsx'

// Notificação visual do alerta: um "relâmpago" na tela + cartão que desce tremendo
export default function Aviso() {
  const { aviso, fecharAviso, ir } = useApp()
  if (!aviso) return null
  return (
    <>
      <div key={'flash' + aviso.id} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60] animate-flash bg-amarelo/40" />
      <div role="alert" className="fixed inset-x-0 top-2 z-[61] mx-auto w-[min(94vw,36rem)] pt-[env(safe-area-inset-top)]">
        <div key={aviso.id} className="animate-descer">
          <div className="flex animate-choque items-start gap-3 rounded-3xl border-[3px] border-amarelo bg-cartao p-4 shadow-2xl">
            <Faisca humor={aviso.nivel === 'alto' ? 'surpreso' : 'feliz'} tamanho={46} />
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1 text-sm font-black tracking-wide text-laranja uppercase">
                <Zap size={15} fill="currentColor" aria-hidden="true" /> Alerta agora
              </p>
              <p className="text-xl leading-snug font-black">{aviso.titulo}</p>
              <p className="mt-0.5 font-semibold text-suave">{aviso.texto}</p>
              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => {
                    fecharAviso()
                    ir('alertas')
                  }}
                  className="botao min-h-11 bg-marca px-4 text-sobre-marca"
                >
                  Ver alerta
                </button>
                <button onClick={fecharAviso} className="botao min-h-11 bg-fundo-2 px-4">
                  Fechar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
