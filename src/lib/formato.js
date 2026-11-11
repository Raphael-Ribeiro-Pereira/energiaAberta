// Formatação de números no jeito brasileiro (R$ 1.234,56 · 12 kWh · 35%)
const real = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export const brl = (v) => real.format(v) // R$ 12,34
export const brl0 = (v) => 'R$ ' + Math.round(v).toLocaleString('pt-BR') // R$ 12
export const num = (v, casas = 0) =>
  v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas })
export const kwh = (v, casas = 0) => num(v, casas) + ' kWh'
export const pct = (v) => Math.round(v * 100) + '%'

export const DIAS_SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']

export const capitalizar = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1)

// [22, 23, 0, 1, 2] → "das 22h às 3h"   ·   [6, 7, 19, 20, 21] → "das 6h às 8h e das 19h às 22h"
export function faixasHorarias(horas) {
  const grupos = []
  for (const h of [...horas].sort((a, b) => a - b)) {
    const ultimo = grupos.at(-1)
    if (ultimo && h === ultimo.at(-1) + 1) ultimo.push(h)
    else grupos.push([h])
  }
  // junta a virada da meia-noite (23h → 0h) num grupo só
  if (grupos.length > 1 && grupos[0][0] === 0 && grupos.at(-1).at(-1) === 23) {
    grupos.push(grupos.pop().concat(grupos.shift()))
  }
  const textos = grupos.map((g) => `das ${g[0]}h às ${(g.at(-1) + 1) % 24}h`)
  return textos.length > 1 ? textos.slice(0, -1).join(', ') + ' e ' + textos.at(-1) : textos[0]
}
