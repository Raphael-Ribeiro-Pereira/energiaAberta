// Logo do Energia Aberta redesenhada em SVG: fica nítida em qualquer tamanho,
// muda de cor no modo escuro e pode ser animada (porta abrindo + raio).
export const RAIO = 'M57 4.6 L41.6 30.6 L49.6 29.6 L41.2 53 L57.2 26.2 L49.8 27.4 L61 5.6 Z'

export default function Logo({ tamanho = 40, entrada = false, className = '' }) {
  return (
    <svg viewBox="0 0 64 64" width={tamanho} height={tamanho} className={className} aria-hidden="true">
      {/* reflexo no chão */}
      <path d="M2 57.6 C 14 55.8, 34 55.6, 50 57.4 L 47 60.4 C 32 61.4, 15 61.2, 3 60.2 Z" fill="var(--logo-claro)" />
      {/* batente (abertura da porta) */}
      <path d="M32.2 4.6 L44.8 6.6 L42.8 53.6 L32.2 54" fill="none" stroke="var(--logo-claro)" strokeWidth="2.6" strokeLinejoin="round" />
      {/* porta */}
      <path className={entrada ? 'porta-abrindo' : ''} d="M13.2 1.9 L32.2 4.1 L32.2 54.4 L13.2 55.8 Z" fill="var(--logo-porta)" />
      <circle cx="18.4" cy="34.3" r="1.5" fill="var(--logo-claro)" />
      {/* raio */}
      <path className={entrada ? 'raio-caindo' : 'raio-brilho'} d={RAIO} fill="var(--amarelo)" />
    </svg>
  )
}
