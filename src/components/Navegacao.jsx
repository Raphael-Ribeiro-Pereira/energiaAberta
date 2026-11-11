import { House, LayoutGrid, Menu, Plug, ReceiptText } from 'lucide-react'
import { useApp } from '../estado.jsx'

// Barra de baixo, com 5 abas de ícone + nome (padrão de apps como Nubank, WhatsApp e iFood)
const abas = [
  { id: 'inicio', nome: 'Início', Icone: House },
  { id: 'aparelhos', nome: 'Aparelhos', Icone: Plug },
  { id: 'comodos', nome: 'Cômodos', Icone: LayoutGrid },
  { id: 'conta', nome: 'Conta', Icone: ReceiptText },
  { id: 'mais', nome: 'Mais', Icone: Menu },
]

export default function Navegacao() {
  const { tela, ir } = useApp()
  const ativa = abas.some((a) => a.id === tela) ? tela : 'mais' // telas extras acendem a aba "Mais"
  return (
    <nav aria-label="Navegação principal" className="fixed inset-x-0 bottom-0 z-40 border-t border-borda bg-cartao/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md">
      <ul className="mx-auto grid max-w-xl grid-cols-5">
        {abas.map(({ id, nome, Icone }) => {
          const ativo = ativa === id
          return (
            <li key={id}>
              <button onClick={() => ir(id)} aria-current={ativo ? 'page' : undefined} className="flex min-h-16 w-full flex-col items-center justify-center gap-0.5 py-1.5">
                <span className={`grid h-8 w-14 place-items-center rounded-full transition-colors duration-300 ${ativo ? 'bg-marca text-sobre-marca' : 'text-suave'}`}>
                  <Icone size={23} strokeWidth={ativo ? 2.5 : 2} aria-hidden="true" />
                </span>
                <span className={`text-[0.78rem] ${ativo ? 'font-black text-texto' : 'font-semibold text-suave'}`}>{nome}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
