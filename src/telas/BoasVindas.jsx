import { useEffect, useRef } from 'react'
import { ChartColumn, ChevronRight, Sparkles } from 'lucide-react'
import { useApp } from '../estado.jsx'
import Logo from '../components/Logo.jsx'
import Faisca from '../components/Faisca.jsx'

// Primeira abertura: a porta abre, o raio cai, e a pessoa escolhe o jeito de ver (Simples ou Completo)
export default function BoasVindas() {
  const dialogo = useRef(null)
  useEffect(() => {
    const elemento = dialogo.current
    const anterior = document.activeElement
    elemento.showModal()
    return () => { elemento.close(); if (anterior?.isConnected) anterior.focus() }
  }, [])

  const { setModo } = useApp()
  return (
    <dialog ref={dialogo} onCancel={e => e.preventDefault()} aria-modal="true" aria-label="Boas-vindas ao Energia Aberta" className="fixed inset-0 m-0 h-dvh w-full max-h-none max-w-none text-texto z-[70] overflow-y-auto bg-fundo">
      <div className="mx-auto flex min-h-full max-w-md flex-col items-center px-5 pt-[max(2rem,env(safe-area-inset-top))] pb-8 text-center">
        <Logo tamanho={150} entrada />
        <h1 className="mt-1 animate-entrar text-4xl font-black text-[var(--logo-porta)] [animation-delay:1.3s] dark:text-texto">Energia Aberta</h1>
        <p className="mt-2 animate-entrar text-xl font-semibold text-suave [animation-delay:1.5s]">Entenda sua conta de luz e descubra onde dá pra economizar.</p>

        <div className="mt-6 flex animate-entrar items-center gap-3 rounded-3xl bg-cartao p-4 text-left shadow-md [animation-delay:1.8s]">
          <Faisca tamanho={52} />
          <p className="font-semibold">
            Oi! Eu sou o <b>Faísca</b>. Como você prefere ver suas informações?
          </p>
        </div>

        <div className="mt-4 grid w-full animate-entrar gap-3 [animation-delay:2s]">
          <Escolha Icone={Sparkles} titulo="Simplificada" texto="Quanto vou pagar, para onde vai o dinheiro e se dá pra pagar menos. Sem gráficos." aoTocar={() => setModo('simples')} principal />
          <Escolha Icone={ChartColumn} titulo="Expandida" texto="Relatório completo do mês, gráficos e dicas. Para quem tem sensor, energia solar ou casa inteligente." aoTocar={() => setModo('completo')} />
        </div>
        <p className="mt-4 text-sm font-semibold text-suave">Dá pra trocar depois, a qualquer hora.</p>
        <p className="mt-auto pt-6 text-sm font-bold text-suave">Protótipo · Dados de demonstração · UFABC, Grupo 2</p>
      </div>
    </dialog>
  )
}

function Escolha({ Icone, titulo, texto, aoTocar, principal = false }) {
  return (
    <button
      onClick={aoTocar}
      className={`flex w-full items-center gap-4 rounded-3xl border-2 p-4 text-left shadow-sm transition-transform active:scale-[.98] ${
        principal ? 'border-marca bg-marca text-sobre-marca' : 'border-borda bg-cartao'
      }`}
    >
      <span className={`grid size-14 shrink-0 place-items-center rounded-2xl ${principal ? 'bg-white/20' : 'bg-fundo-2 text-marca'}`}>
        <Icone size={30} aria-hidden="true" />
      </span>
      <span className="flex-1">
        <span className="block text-2xl font-black">{titulo}</span>
        <span className={`font-semibold ${principal ? 'opacity-90' : 'text-suave'}`}>{texto}</span>
      </span>
      <ChevronRight aria-hidden="true" />
    </button>
  )
}
