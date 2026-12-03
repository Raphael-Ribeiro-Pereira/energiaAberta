import { useState } from 'react'
import { HardDrive } from 'lucide-react'
import { useApp } from '../estado.jsx'
import { ler, salvar } from '../lib/armazenamento'
import Logo from '../components/Logo.jsx'

export default function Entrar() {
  const { entrar } = useApp()
  const perfil = ler('conta', null)
  const [nome, setNome] = useState('')
  const [erro, setErro] = useState('')

  function enviar(evento) {
    evento.preventDefault()
    if (nome.trim().length < 2) return setErro('Escreva seu nome.')
    const conta = { nome: nome.trim(), email: '', local: true }
    salvar('conta', conta)
    entrar(conta, true)
  }

  return (
    <main className="grid min-h-dvh md:grid-cols-2">
      {/* lado da marca: só aparece no PC */}
      <section
        className="relative hidden flex-col justify-between overflow-hidden p-10 text-white md:flex"
        style={{ background: 'linear-gradient(150deg, var(--heroi-1), var(--heroi-2))' }}
      >
        <div className="flex items-center gap-3">
          <span className="grid size-16 place-items-center rounded-2xl bg-[#FFFDF9]">
            <Logo tamanho={48} />
          </span>
          <span className="text-2xl font-black">Energia Aberta</span>
        </div>
        <div>
          <h1 className="text-5xl leading-tight font-black">Entenda sua conta de luz.</h1>
          <p className="mt-4 max-w-md text-xl font-semibold text-white/80">Veja quanto cada cômodo gasta, de onde vem a sua energia e onde dá para economizar.</p>
        </div>
        <svg aria-hidden="true" viewBox="0 0 400 80" preserveAspectRatio="none" className="absolute inset-x-0 bottom-16 h-20 w-full opacity-50">
          <path d="M0 50 C 60 10, 110 80, 170 45 S 290 15, 400 50" fill="none" stroke="var(--amarelo)" strokeWidth="3" strokeDasharray="2 12" strokeLinecap="round" className="traco-fluindo" />
        </svg>
        <p className="text-sm font-bold text-white/70">Protótipo · UFABC, Grupo 2 · dados de demonstração</p>
      </section>

      <section className="flex flex-col items-center justify-center px-5 py-10">
        <div className="w-full max-w-sm">
          <div className="mb-6 flex flex-col items-center text-center md:hidden">
            <Logo tamanho={110} entrada />
            <p className="mt-2 text-3xl font-black text-[var(--logo-porta)] dark:text-texto">Energia Aberta</p>
          </div>
          <h2 className="mb-4 text-2xl font-black">Começar no Energia Aberta</h2>
          {perfil ? (
            <button className="botao w-full bg-marca text-sobre-marca" onClick={() => entrar({ ...perfil, local: true }, false)}>
              Continuar como {perfil.nome}
            </button>
          ) : (
            <form onSubmit={enviar} className="space-y-3">
              <Campo id="nome" rotulo="Nome do perfil" erro={erro}>
                <input id="nome" value={nome} maxLength={80} onChange={e => setNome(e.target.value)} autoComplete="given-name" className={classeCampo(erro)} />
              </Campo>
              <button className="botao w-full bg-marca text-sobre-marca">Criar perfil local</button>
            </form>
          )}
          <button onClick={() => entrar({ nome: 'Visitante', email: '' }, true)} className="botao mt-3 w-full border-2 border-borda text-suave">
            Entrar como visitante
          </button>
          <p className="mt-5 flex items-start gap-2 text-sm text-suave">
            <HardDrive size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
            O perfil e a casa ficam neste navegador. Quem usa este navegador pode abrir o perfil local.
          </p>
        </div>
      </section>
    </main>
  )
}

const classeCampo = (erro) =>
  `mt-1 block min-h-13 w-full rounded-2xl border-2 bg-cartao px-4 text-lg font-semibold outline-none focus:border-marca ${erro ? 'border-laranja' : 'border-borda'}`

function Campo({ id, rotulo, erro, children }) {
  return (
    <div>
      <label htmlFor={id} className="font-extrabold">
        {rotulo}
      </label>
      {children}
      {erro && (
        <p role="alert" className="mt-1 font-bold text-laranja">
          {erro}
        </p>
      )}
    </div>
  )
}
