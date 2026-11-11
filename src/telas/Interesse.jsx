import { useState } from 'react'
import { Lock, Trash2, Zap } from 'lucide-react'
import { useApp } from '../estado.jsx'
import Tela from '../components/Tela.jsx'
import Faisca from '../components/Faisca.jsx'

const TEMAS = ['Gasto por aparelho', 'Alertas', 'Conta explicada', 'Comparar fornecedores', 'Caminho da energia']

// Teste de demanda: guarda nome e e-mail SÓ neste aparelho. Nada é enviado para lugar nenhum.
export default function Interesse() {
  const { interesses, setInteresses } = useApp()
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [temas, setTemas] = useState([])
  const [erros, setErros] = useState({})
  const [enviado, setEnviado] = useState(null) // primeiro nome de quem acabou de se cadastrar

  function enviar(evento) {
    evento.preventDefault()
    const problemas = {}
    if (nome.trim().length < 2) problemas.nome = 'Escreva seu nome.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) problemas.email = 'Confira o e-mail (exemplo: maria@email.com).'
    setErros(problemas)
    if (Object.keys(problemas).length) return
    setInteresses((lista) => [...lista, { nome: nome.trim(), email: email.trim(), temas, quando: new Date().toISOString() }])
    setEnviado(nome.trim().split(' ')[0])
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setNome('')
    setEmail('')
    setTemas([])
  }

  const alternarTema = (t) => setTemas((lista) => (lista.includes(t) ? lista.filter((x) => x !== t) : [...lista, t]))
  const esconderEmail = (e) => e.replace(/^(.).*(@.*)$/, '$1•••$2')

  return (
    <Tela titulo="Quero usar o app" subtitulo="Deixe seu contato para testar quando ficar pronto" voltar="mais">
      <p className="mb-4 flex items-start gap-2 rounded-2xl bg-fundo-2 p-3 font-semibold">
        <Lock size={20} aria-hidden="true" className="mt-0.5 shrink-0" />
        Nada é enviado: fica salvo só neste aparelho. É um teste para medir o interesse pela ideia.
      </p>

      {enviado ? (
        <section className="cartao text-center">
          <Confete />
          <Faisca tamanho={80} className="mx-auto" />
          <p className="mt-3 text-2xl font-black">Anotado, {enviado}!</p>
          <p className="font-semibold text-suave">Você agora é oficialmente do time Energia Aberta. ⚡</p>
          <button onClick={() => setEnviado(null)} className="botao mt-4 w-full bg-marca text-lg text-sobre-marca">
            Cadastrar outra pessoa
          </button>
        </section>
      ) : (
        <form onSubmit={enviar} noValidate className="cartao space-y-4">
          <Campo id="nome" rotulo="Seu nome" erro={erros.nome}>
            <input id="nome" value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="name" className={classeCampo(erros.nome)} placeholder="Maria da Silva" />
          </Campo>
          <Campo id="email" rotulo="Seu e-mail" erro={erros.email}>
            <input
              id="email"
              type="email"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              className={classeCampo(erros.email)}
              placeholder="maria@email.com"
            />
          </Campo>
          <fieldset>
            <legend className="font-extrabold">O que mais te interessou? (opcional)</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {TEMAS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => alternarTema(t)}
                  aria-pressed={temas.includes(t)}
                  className={`min-h-11 rounded-full border-2 px-3 font-bold transition-colors ${temas.includes(t) ? 'border-marca bg-marca text-sobre-marca' : 'border-borda'}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </fieldset>
          <button type="submit" className="botao w-full bg-amarelo text-lg text-[#1E2226]">
            <Zap size={22} fill="currentColor" aria-hidden="true" /> Quero participar
          </button>
        </form>
      )}

      {interesses.length > 0 && <Resultado interesses={interesses} esconderEmail={esconderEmail} limpar={() => setInteresses([])} />}
    </Tela>
  )
}

const classeCampo = (erro) =>
  `mt-1 block min-h-13 w-full rounded-2xl border-2 bg-fundo px-4 text-lg font-semibold outline-none focus:border-marca ${erro ? 'border-laranja' : 'border-borda'}`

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

// Resumo do teste de demanda (útil para mostrar na aula quantos se interessaram)
function Resultado({ interesses, esconderEmail, limpar }) {
  const maximo = Math.max(1, ...TEMAS.map((t) => interesses.filter((p) => p.temas.includes(t)).length))
  return (
    <section className="cartao mt-4">
      <h2 className="text-xl font-black">
        {interesses.length} {interesses.length === 1 ? 'pessoa interessada' : 'pessoas interessadas'} neste aparelho
      </h2>
      <ul className="mt-3 space-y-2">
        {TEMAS.map((t) => {
          const n = interesses.filter((p) => p.temas.includes(t)).length
          return (
            <li key={t}>
              <div className="flex justify-between text-sm font-bold">
                <span>{t}</span>
                <span>{n}</span>
              </div>
              <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-fundo-2">
                <div className="h-full rounded-full bg-amarelo transition-[width] duration-700" style={{ width: `${(n / maximo) * 100}%` }} />
              </div>
            </li>
          )
        })}
      </ul>
      <ul className="mt-4 space-y-1 text-sm font-semibold text-suave">
        {interesses.map((p, i) => (
          <li key={i}>
            {p.nome} · {esconderEmail(p.email)}
          </li>
        ))}
      </ul>
      <button
        onClick={() => confirm('Apagar a lista de interessados salva neste aparelho?') && limpar()}
        className="botao mt-3 min-h-11 border-2 border-borda px-4 text-sm text-suave"
      >
        <Trash2 size={18} aria-hidden="true" /> Apagar lista
      </button>
    </section>
  )
}

// Chuva de raios para comemorar o cadastro
function Confete() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[55] overflow-hidden">
      {Array.from({ length: 18 }, (_, i) => (
        <Zap
          key={i}
          size={18 + (i % 3) * 8}
          fill="currentColor"
          className="absolute top-0 animate-cair"
          style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 6) * 0.15}s`, color: i % 3 ? 'var(--amarelo)' : 'var(--laranja)' }}
        />
      ))}
    </div>
  )
}
