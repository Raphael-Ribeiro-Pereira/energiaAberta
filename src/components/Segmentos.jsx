// Botões lado a lado para escolher uma opção (ex.: Simples | Completo)
export default function Segmentos({ opcoes, valor, aoMudar, rotulo, cheio = false }) {
  return (
    <div role="group" aria-label={rotulo} className={`${cheio ? 'flex w-full' : 'inline-flex'} max-w-full flex-wrap rounded-2xl bg-fundo-2 p-1`}>
      {opcoes.map(({ id, nome, Icone }) => (
        <button
          key={id}
          onClick={() => aoMudar(id)}
          aria-pressed={valor === id}
          className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full px-2 sm:px-4 font-extrabold transition-all duration-300 ${
            cheio ? 'flex-1' : ''
          } ${valor === id ? 'bg-cartao text-texto shadow-md' : 'text-suave'}`}
        >
          {Icone && <Icone size={19} aria-hidden="true" />}
          {nome}
        </button>
      ))}
    </div>
  )
}
