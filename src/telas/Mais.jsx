import { ChartColumn, GraduationCap, House, LogOut, Moon, Radar, Route, Scale, Sparkles, Sun, Users } from 'lucide-react'
import { useApp } from '../estado.jsx'
import Tela from '../components/Tela.jsx'
import Segmentos from '../components/Segmentos.jsx'
import Chave from '../components/Chave.jsx'
import Logo from '../components/Logo.jsx'
import { fundoDaCor, iconeDaCor } from '../components/LinhaAparelho.jsx'

// Menu "Mais": atalhos para as outras telas + ajustes (modo, tema, texto maior)
export default function Mais() {
  const { ir, modo, setModo, tema, setTema, textoGrande, setTextoGrande, usuario, sair, setTutorial } = useApp()
  const atalhos = [
    { id: 'caminho', nome: 'Caminho da energia', texto: 'De onde vem e pra onde vai o R$', Icone: Route, cor: 'var(--ciano)' },
    { id: 'casa-demo', nome: 'Controle remoto da casa', texto: 'Abra a planta e conecte um celular', Icone: House, cor: 'var(--ciano)' },
    { id: 'casa', nome: 'Minha casa', texto: 'Simule com os seus dados', Icone: House, cor: 'var(--laranja)' },
    { id: 'comparador', nome: 'Comparar fornecedores', texto: 'Sua conta em várias empresas', Icone: Scale, cor: 'var(--marca)' },
    { id: 'sensor', nome: 'Conectar sensor', texto: 'Como instalar', Icone: Radar, cor: 'var(--amarelo)' },
    { id: 'interesse', nome: 'Quero usar o app', texto: 'Deixe seu contato para testar', Icone: Users, cor: 'var(--g6)', largo: true },
  ]

  return (
    <Tela titulo="Mais">
      <section className="cartao mb-5 flex flex-wrap items-center gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-marca text-xl font-black text-sobre-marca">{usuario.nome[0].toUpperCase()}</span>
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-extrabold">{usuario.nome}</span>
          <span className="block truncate text-sm font-semibold text-suave">{usuario.email || 'Conhecendo o app sem conta'}</span>
        </span>
        <button onClick={() => setTutorial(true)} className="botao min-h-11 bg-fundo-2 px-4 text-sm">
          <GraduationCap size={18} aria-hidden="true" /> Ver tutorial
        </button>
        <button onClick={sair} className="botao min-h-11 border-2 border-borda px-4 text-sm text-suave">
          <LogOut size={18} aria-hidden="true" /> Sair
        </button>
      </section>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {atalhos.map((a) => (
          <button key={a.id} onClick={() => ir(a.id)} className={`cartao flex flex-col items-start gap-2 text-left ${a.largo ? 'col-span-2' : ''}`}>
            <span className="grid size-12 place-items-center rounded-2xl" style={{ background: fundoDaCor(a.cor), color: iconeDaCor(a.cor) }}>
              <a.Icone size={26} aria-hidden="true" />
            </span>
            <span className="text-lg leading-tight font-extrabold">{a.nome}</span>
            <span className="text-sm font-semibold text-suave">{a.texto}</span>
          </button>
        ))}
      </div>

      <section className="cartao mt-5 space-y-5">
        <h2 className="text-xl font-black">Do seu jeito</h2>
        <div>
          <p className="font-extrabold">Jeito de ver o painel</p>
          <p className="mb-2 text-sm font-semibold text-suave">Simples mostra o essencial. Completo mostra gráficos e análises.</p>
          <Segmentos
            cheio
            rotulo="Jeito de ver o painel"
            valor={modo}
            aoMudar={setModo}
            opcoes={[
              { id: 'simples', nome: 'Simples', Icone: Sparkles },
              { id: 'completo', nome: 'Completo', Icone: ChartColumn },
            ]}
          />
        </div>
        <div>
          <p className="mb-2 font-extrabold">Tema</p>
          <Segmentos
            cheio
            rotulo="Tema"
            valor={tema}
            aoMudar={setTema}
            opcoes={[
              { id: 'claro', nome: 'Claro', Icone: Sun },
              { id: 'escuro', nome: 'Escuro', Icone: Moon },
            ]}
          />
        </div>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-extrabold">Texto maior</p>
            <p className="text-sm font-semibold text-suave">Aumenta letras e botões</p>
          </div>
          <Chave ligada={textoGrande} aoMudar={setTextoGrande} rotulo="Texto maior" />
        </div>
      </section>

      <section className="cartao mt-5 flex items-start gap-3">
        <Logo tamanho={56} className="shrink-0" />
        <div>
          <h2 className="text-xl font-black">Sobre este protótipo</h2>
          <p className="mt-1 font-semibold text-suave">
            Projeto da disciplina Inovações para Engenharia (UFABC), Grupo 2. Serve para mostrar a ideia e testar se ela faz sentido. Os números são simulados
            ou estimativas; tarifas, ofertas e fornecedores são fictícios.
          </p>
          <p className="mt-2 text-sm font-semibold text-suave">Apresentando? Toque 3 vezes no logo lá em cima para abrir o modo demonstração.</p>
        </div>
      </section>
    </Tela>
  )
}
