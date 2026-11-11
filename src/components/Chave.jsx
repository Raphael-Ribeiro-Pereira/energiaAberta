// Chave liga/desliga (estilo dos ajustes do celular)
export default function Chave({ ligada, aoMudar, rotulo }) {
  return (
    <button
      role="switch"
      aria-checked={ligada}
      aria-label={rotulo}
      onClick={() => aoMudar(!ligada)}
      className={`relative h-8 w-14 shrink-0 rounded-full transition-colors duration-300 ${ligada ? 'bg-marca' : 'bg-borda'}`}
    >
      <span className={`absolute top-1 left-1 size-6 rounded-full bg-white shadow transition-transform duration-300 ${ligada ? 'translate-x-6' : ''}`} />
    </button>
  )
}
