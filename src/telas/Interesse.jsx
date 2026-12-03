import { useState } from 'react'
import { useApp } from '../estado.jsx'
import Tela from '../components/Tela.jsx'

const TEMAS = ['Gasto por aparelho', 'Conta explicada', 'Comparar fornecedores', 'Caminho da energia']

export default function Interesse() {
  const { interesses, setInteresses } = useApp()
  const [temas, setTemas] = useState([])
  const [registrado, setRegistrado] = useState(false)

  function registrar(evento) {
    evento.preventDefault()
    if (!temas.length || registrado) return
    setInteresses(lista => [...lista, { temas }])
    setRegistrado(true)
  }

  return (
    <Tela titulo="Pesquisa da demonstração" subtitulo="Vote nos recursos que você gostaria de usar. Os votos ficam neste navegador." voltar="mais">
      <form className="cartao space-y-3" onSubmit={registrar}>
        {registrado ? <p role="status">Voto registrado neste aparelho.</p> : (
          <>
            <fieldset className="space-y-2">
              <legend className="font-black">Quais recursos mais interessam?</legend>
              {TEMAS.map(tema => (
                <label key={tema} className="flex min-h-11 items-center gap-3">
                  <input type="checkbox" checked={temas.includes(tema)} onChange={() => setTemas(lista => lista.includes(tema) ? lista.filter(t => t !== tema) : [...lista, tema])} />
                  {tema}
                </label>
              ))}
            </fieldset>
            <button className="botao bg-marca px-4 text-sobre-marca disabled:opacity-50" disabled={!temas.length}>Registrar voto</button>
          </>
        )}
      </form>
      <section className="cartao mt-4">
        <h2 className="text-xl font-black">Votos neste aparelho</h2>
        <ul>{TEMAS.map(tema => <li key={tema}>{tema} · {interesses.filter(i => i.temas?.includes(tema)).length}</li>)}</ul>
      </section>
    </Tela>
  )
}
