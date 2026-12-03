// De onde vem o número: cor + texto (nunca só a cor)
const CORES = { projetado: 'var(--amarelo)', real: 'var(--ciano)', estimado: 'var(--amarelo)', exemplo: 'var(--g6)' }

export default function Etiqueta({ tipo, texto }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border-2 px-2 text-sm font-bold text-texto" style={{ borderColor: CORES[tipo] }}>
      <span aria-hidden="true" className="size-2 rounded-full" style={{ background: CORES[tipo] }} />
      {texto ?? tipo}
    </span>
  )
}
