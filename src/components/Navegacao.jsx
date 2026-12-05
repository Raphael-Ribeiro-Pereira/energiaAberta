import { ChartColumn, House, Menu, ReceiptText } from 'lucide-react'
import { useApp } from '../estado.jsx'

// Celular: barra de baixo com 4 abas (padrão Nubank, WhatsApp, iFood).
// PC (tela larga): a mesma barra vira um menu lateral à esquerda.
const abas = [
  { id: 'inicio', nome: 'Início', Icone: House },
  { id: 'relatorio', nome: 'Relatório', Icone: ChartColumn },
  { id: 'conta', nome: 'Conta', Icone: ReceiptText },
  { id: 'mais', nome: 'Mais', Icone: Menu },
]

export default function Navegacao() {
  const { tela, ir } = useApp()
  const atual = ['empresas', 'caminho'].includes(tela) ? 'conta' : tela === 'relatorio-mes' ? 'relatorio' : tela // o mapa e as empresas saem da Conta
  const ativa = abas.some((a) => a.id === atual) ? atual : 'mais' // telas extras acendem a aba "Mais"
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-borda bg-cartao/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:inset-y-0 md:right-auto md:w-24 md:border-t-0 md:border-r md:pb-0"
    >
      <ul className="mx-auto grid max-w-xl grid-cols-4 md:max-w-none md:grid-cols-1 md:gap-2 md:pt-24">
        {abas.map(({ id, nome, Icone }) => {
          const ativo = ativa === id
          return (
            <li key={id} className="min-w-0">
              <button onClick={() => ir(id)} aria-current={ativo ? 'page' : undefined} className="flex min-h-16 w-full flex-col items-center justify-center gap-0.5 py-1.5">
                <span className={`grid h-8 w-full max-w-14 place-items-center rounded-full transition-colors duration-300 ${ativo ? 'bg-marca text-sobre-marca' : 'text-suave'}`}>
                  <Icone size={23} strokeWidth={ativo ? 2.5 : 2} aria-hidden="true" />
                </span>
                <span className={`max-w-full break-words text-center text-[0.72rem] sm:text-[0.78rem] ${ativo ? 'font-black text-texto' : 'font-semibold text-suave'}`}>{nome}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
