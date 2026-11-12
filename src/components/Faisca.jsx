// Faísca: o mascote do app, um raio simpático que aparece em dicas, alertas e comemorações.
// humor: 'feliz' | 'surpreso' | 'calor'
export default function Faisca({ humor = 'feliz', tamanho = 56, parado = false, className = '' }) {
  return (
    <svg
      viewBox="0 0 60 80"
      width={tamanho}
      height={(tamanho * 80) / 60}
      aria-hidden="true"
      className={`shrink-0 overflow-visible ${parado ? '' : 'animate-flutuar'} ${className}`}
    >
      <path d="M34 2 L8 44 L26 44 L18 78 L52 30 L33 30 L44 2 Z" fill="#F6BD06" stroke="#C99400" strokeWidth="2.5" strokeLinejoin="round" />
      {/* bochechas */}
      <circle cx="18.5" cy="33" r="2.6" fill="#F28C28" opacity=".55" />
      <circle cx="34" cy="33.5" r="2.6" fill="#F28C28" opacity=".55" />
      {/* olhos (piscam) */}
      <g className="animate-piscar" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
        <ellipse cx="23.6" cy="25" rx="2.8" ry="3.8" fill="#1E2226" />
        <ellipse cx="30.8" cy="24" rx="2.8" ry="3.8" fill="#1E2226" />
        <circle cx="24.6" cy="23.6" r="1" fill="#fff" />
        <circle cx="31.8" cy="22.6" r="1" fill="#fff" />
      </g>
      {/* boca conforme o humor */}
      {humor === 'feliz' && <path d="M22 33.5 Q 27.5 39 33 33" fill="none" stroke="#1E2226" strokeWidth="2.4" strokeLinecap="round" />}
      {humor === 'surpreso' && <ellipse cx="27.5" cy="35" rx="2.6" ry="3.2" fill="#1E2226" />}
      {humor === 'calor' && (
        <>
          <path d="M22 35 q 2.5 -2.5 5 0 t 5 0" fill="none" stroke="#1E2226" strokeWidth="2.2" strokeLinecap="round" />
          <path className="animate-suor" d="M42 12 q 3.5 5 0 7.5 q -3.5 -2.5 0 -7.5 z" fill="#5BC0DE" />
        </>
      )}
    </svg>
  )
}
