import './PlantaDemo.css'

const objetos = [
  ['🎮', '📺', '❄️', '💡', '🌙', '💡'],
  ['❄️', '📺', '💡', '💡', '🪞', '💡'],
  ['🚿', '🚰', '♨️', '💡'],
  ['🧊', '🍳', '▣', '🍟', '♨️', '♨️', '💡'],
  ['📺', '💡'],
]

export function PlantaDemo({ comodos, potencia, abrir }) {
  return (
    <div className="planta-demo" aria-label="Planta da casa">
      {comodos.map((comodo, indice) => (
        <button key={comodo.nome} type="button" className="planta-demo-comodo" onClick={() => abrir(indice)}>
          <span className="planta-demo-moveis" aria-hidden="true">{comodo.icone}</span>
          <strong>{comodo.nome}</strong>
          <span className="text-sm">{potencia(indice)} W agora</span>
        </button>
      ))}
    </div>
  )
}

export function VistaComodoDemo({ indice, comodo, aparelhos, ligado, alternar, bloqueado }) {
  return (
    <div className="planta-demo-vista" aria-label={'Vista de ' + comodo.nome}>
      <span className="planta-demo-movel" aria-hidden="true">{comodo.icone}</span>
      <div className="planta-demo-objetos">
        {aparelhos.map((a, posicao) => (
          <button key={a.id} type="button" disabled={bloqueado || a.automatico}
            aria-pressed={ligado(a.id)} onClick={() => alternar(a.id)}
            className="planta-demo-objeto">
            <span aria-hidden="true">{objetos[indice][posicao]}</span>
            <strong>{a.nome}</strong>
          </button>
        ))}
      </div>
    </div>
  )
}
