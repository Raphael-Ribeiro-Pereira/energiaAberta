import { useState } from 'react'
import { Eye, EyeOff, Lock } from 'lucide-react'
import { useApp } from '../estado.jsx'
import { ler, salvar } from '../lib/armazenamento'
import Logo from '../components/Logo.jsx'
import Segmentos from '../components/Segmentos.jsx'

const emailValido = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim())

// Login e cadastro do protótipo. Não existe servidor: a conta (nome e e-mail) fica só neste
// aparelho e a senha é apenas conferida no formulário, nunca guardada.
export default function Entrar() {
  const { entrar } = useApp()
  const [aba, setAba] = useState(() => (ler('conta', null) ? 'entrar' : 'cadastrar'))
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [verSenha, setVerSenha] = useState(false)
  const [erros, setErros] = useState({})
  const cadastro = aba === 'cadastrar'

  function enviar(evento) {
    evento.preventDefault()
    const problemas = {}
    if (cadastro && nome.trim().length < 2) problemas.nome = 'Escreva seu nome.'
    if (!emailValido(email)) problemas.email = 'Confira o e-mail (exemplo: maria@email.com).'
    if (senha.length < 6) problemas.senha = 'A senha precisa ter pelo menos 6 caracteres.'
    const salva = ler('conta', null)
    if (!cadastro && emailValido(email) && salva?.email !== email.trim().toLowerCase())
      problemas.email = 'Não achamos essa conta neste aparelho. Crie uma conta.'
    setErros(problemas)
    if (Object.keys(problemas).length) return

    if (cadastro) {
      const conta = { nome: nome.trim(), email: email.trim().toLowerCase() }
      salvar('conta', conta)
      entrar(conta, true)
    } else entrar(salva, false)
  }

  // Entrar sem cadastro (útil na apresentação)
  const visitante = () => entrar({ nome: 'Visitante', email: '' }, true)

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
          <h2 className="mb-4 text-2xl font-black">{cadastro ? 'Criar sua conta' : 'Bem-vindo de volta'}</h2>
          <Segmentos
            cheio
            rotulo="Entrar ou criar conta"
            valor={aba}
            aoMudar={(id) => {
              setAba(id)
              setErros({})
            }}
            opcoes={[
              { id: 'entrar', nome: 'Entrar' },
              { id: 'cadastrar', nome: 'Criar conta' },
            ]}
          />
          <form onSubmit={enviar} noValidate className="mt-5 space-y-4">
            {cadastro && (
              <Campo id="nome" rotulo="Nome" erro={erros.nome}>
                <input id="nome" value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="name" className={classeCampo(erros.nome)} placeholder="Maria da Silva" />
              </Campo>
            )}
            <Campo id="email" rotulo="E-mail" erro={erros.email}>
              <input id="email" type="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" className={classeCampo(erros.email)} placeholder="maria@email.com" />
            </Campo>
            <Campo id="senha" rotulo="Senha" erro={erros.senha}>
              <span className="relative block">
                <input
                  id="senha"
                  type={verSenha ? 'text' : 'password'}
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  autoComplete={cadastro ? 'new-password' : 'current-password'}
                  className={`${classeCampo(erros.senha)} pr-14`}
                />
                <button type="button" onClick={() => setVerSenha(!verSenha)} aria-label={verSenha ? 'Esconder senha' : 'Mostrar senha'} className="absolute top-1/2 right-1.5 grid size-11 -translate-y-1/2 place-items-center rounded-full text-suave">
                  {verSenha ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
                </button>
              </span>
            </Campo>
            <button type="submit" className="botao w-full bg-marca text-lg text-sobre-marca">
              {cadastro ? 'Criar conta' : 'Entrar'}
            </button>
          </form>
          <button onClick={visitante} className="botao mt-3 w-full border-2 border-borda text-suave">
            Só quero conhecer o app
          </button>
          <p className="mt-5 flex items-start gap-2 text-sm font-semibold text-suave">
            <Lock size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
            Protótipo: nada é enviado. Nome e e-mail ficam só neste aparelho; a senha não é guardada.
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
