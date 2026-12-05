import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, House, LayoutGrid, Radar, Smartphone, ReceiptText } from 'lucide-react'
import { useApp } from '../estado.jsx'
import Faisca from '../components/Faisca.jsx'

// Tutorial para quem acabou de criar a conta: um passo por área do app.
// Cada passo leva a pessoa para a tela que está sendo explicada (o tutorial fica por cima).
const PASSOS = [
  { tela: 'inicio', Icone: House, titulo: 'Seu painel de energia', texto: 'Quanto a conta do mês deve dar. Toque no valor para abrir a conta. No alto você troca entre Simplificada e Expandida.' },
  { tela: 'relatorio', Icone: LayoutGrid, titulo: 'Seu relatório', texto: 'Quanto a conta e o preço do kWh subiram no ano, e como foi o mês passado.' },
  { tela: 'conta', Icone: ReceiptText, titulo: 'Sua conta', texto: 'Para onde vai cada real e qual empresa sairia mais barata para o seu jeito de usar energia.' },
  { tela: 'casa-demo', Icone: Smartphone, titulo: 'Controle a casa de demonstração', texto: 'Conecte um celular pelo QR, ligue os aparelhos e feche o mês para ver o relatório.' },
  { tela: 'inicio', Icone: Radar, titulo: 'Você está no nível 0', texto: 'Por enquanto o app só sabe o que vem na conta da distribuidora. Cada sensor instalado libera mais coisas: gasto por cômodo, por tomada, proteção e energia solar.' },
]

export default function Tutorial() {
  const dialogo = useRef(null)
  useEffect(() => {
    const elemento = dialogo.current
    const anterior = document.activeElement
    elemento.showModal()
    return () => { elemento.close(); if (anterior?.isConnected) anterior.focus() }
  }, [])

  const { usuario, setTutorial, ir } = useApp()
  const [passo, setPasso] = useState(0)
  const atual = PASSOS[passo]
  const ultimo = passo === PASSOS.length - 1

  function ir_para(n) {
    setPasso(n)
    ir(PASSOS[n].tela, true)
  }

  function terminar(destino = 'inicio') {
    setTutorial(false)
    ir(destino, true)
  }

  return (
    <dialog ref={dialogo} onCancel={e => e.preventDefault()} aria-modal="true" aria-label="Tutorial do Energia Aberta" className="fixed inset-0 m-0 h-dvh w-full max-h-none max-w-none text-texto z-[70] flex items-end justify-center bg-black/55 p-3 md:items-center">
      <div key={passo} className="w-full max-w-md animate-subir rounded-3xl bg-cartao p-5 shadow-2xl md:animate-entrar">
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm font-black tracking-wide text-marca uppercase">
            {passo === 0 ? `Oi, ${usuario.nome.split(' ')[0]}!` : `Passo ${passo + 1} de ${PASSOS.length}`}
          </p>
          <button onClick={() => terminar()} className="min-h-11 rounded-full px-3 text-sm font-extrabold text-suave">
            Pular
          </button>
        </div>
        <div className="mt-2 flex items-center gap-4">
          <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-marca-clara text-texto">
            <atual.Icone size={32} aria-hidden="true" />
          </span>
          <h2 className="text-2xl leading-tight font-black">{atual.titulo}</h2>
        </div>
        <div className="mt-3 flex items-start gap-3">
          <p className="flex-1 text-lg font-semibold text-suave">{atual.texto}</p>
          {passo === 0 && <Faisca tamanho={44} />}
        </div>

        <div className="mt-5 flex items-center gap-3">
          <div className="flex flex-1 gap-1.5" aria-hidden="true">
            {PASSOS.map((p, i) => (
              <span key={p.titulo} className={`h-2 rounded-full transition-all ${i === passo ? 'w-6 bg-marca' : 'w-2 bg-borda'}`} />
            ))}
          </div>
          {passo > 0 && (
            <button onClick={() => ir_para(passo - 1)} aria-label="Passo anterior" className="grid size-12 place-items-center rounded-full bg-fundo-2">
              <ChevronLeft aria-hidden="true" />
            </button>
          )}
          {!ultimo && <button onClick={() => ir_para(passo + 1)} className="botao bg-marca px-5 text-sobre-marca">Próximo <ChevronRight size={20} aria-hidden="true" /></button>}
        </div>
        {ultimo && <button onClick={() => terminar('sensor')} className="botao mt-4 w-full bg-marca text-lg text-sobre-marca">Vamos instalar seu primeiro sensor? <ChevronRight aria-hidden="true" /></button>}
      </div>
    </dialog>
  )
}
