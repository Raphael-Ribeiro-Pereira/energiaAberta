// Estilo comum dos gráficos (Recharts), usando as cores do tema claro/escuro
export const eixo = {
  tick: { fill: 'var(--suave)', fontSize: 13, fontWeight: 700 },
  axisLine: false,
  tickLine: false,
}

export const dicaGrafico = {
  contentStyle: {
    background: 'var(--cartao)',
    border: '1px solid var(--borda)',
    borderRadius: 14,
    color: 'var(--texto)',
    fontWeight: 700,
  },
  labelStyle: { color: 'var(--suave)' },
  itemStyle: { color: 'var(--texto)' },
}
