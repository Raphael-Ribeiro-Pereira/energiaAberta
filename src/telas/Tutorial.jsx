import { useState } from 'react'
import { ChevronLeft, ChevronRight, House, LayoutGrid, Radar, ReceiptText, Route } from 'lucide-react'
import { useApp } from '../estado.jsx'
import Faisca from '../components/Faisca.jsx'

// Tutorial para quem acabou de criar a conta: um passo por área do app.
// Cada passo leva a pessoa para a tela que está sendo explicada (o tutorial fica por cima).
const PASSOS = [
  { tela: 'inicio', Icone: House, titulo: 'Sua conta antes de chegar', texto: 'No Início você vê quanto a conta do mês deve dar, se está subindo e a dica da semana.' },
  { tela: 'comodos', Icone: LayoutGrid, titulo: 'Cômodo por cômodo', texto: 'Veja quanto cada cômodo e cada aparelho gasta. Toque num cômodo para abrir os detalhes.' },
  { tela: 'caminho', Icone: Route, titulo: 'De onde vem sua energia', texto: 'Siga no mapa o caminho da usina até a sua tomada e veja quanto cada etapa custa.' },
  { tela: 'conta', Icone: ReceiptText, titulo: 'A conta explicada', texto: 'Cada linha da conta de luz em palavras simples. Toque no "?" para entender.' },
  { tela: 'sensor', Icone: Radar, titulo: 'Conecte o sensor', texto: 'Com um sensor no quadro de luz, os números passam a ser os da sua casa. Veja como instalar.' },
]

export default function Tutorial() {
  const { usuario, setTutorial, ir } = useApp()
  const [passo, setPasso] = useState(0)
  const atual = PASSOS[passo]
  const ultimo = passo === PASSOS.length - 1

  function ir_para(n) {
    setPasso(n)
    ir(PASSOS[n].tela, true)
  }

  function terminar() {
    setTutorial(false)
    ir('inicio', true)
  }

  return (
    <div role="dialog" aria-modal="true" aria-label="Tutorial do Energia Aberta" className="fixed inset-0 z-[70] flex items-end justify-center bg-black/55 p-3 md:items-center">
      <div key={passo} className="w-full max-w-md animate-subir rounded-3xl bg-cartao p-5 shadow-2xl md:animate-entrar">
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm font-black tracking-wide text-marca uppercase">
            {passo === 0 ? `Oi, ${usuario.nome.split(' ')[0]}!` : `Passo ${passo + 1} de ${PASSOS.length}`}
          </p>
          <button onClick={terminar} className="min-h-11 rounded-full px-3 text-sm font-extrabold text-suave">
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
              <span key={p.tela} className={`h-2 rounded-full transition-all ${i === passo ? 'w-6 bg-marca' : 'w-2 bg-borda'}`} />
            ))}
          </div>
          {passo > 0 && (
            <button onClick={() => ir_para(passo - 1)} aria-label="Passo anterior" className="grid size-12 place-items-center rounded-full bg-fundo-2">
              <ChevronLeft aria-hidden="true" />
            </button>
          )}
          <button onClick={() => (ultimo ? terminar() : ir_para(passo + 1))} className="botao bg-marca px-5 text-sobre-marca">
            {ultimo ? 'Começar' : 'Próximo'} {!ultimo && <ChevronRight size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </div>
  )
}
