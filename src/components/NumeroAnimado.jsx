import { useEffect, useRef, useState } from 'react'

// Número que "sobe" até o valor, como um contador de energia.
// Quem configurou o celular para "reduzir movimento" vê o número direto.
export default function NumeroAnimado({ valor, formatar, duracao = 900 }) {
  const [mostrado, setMostrado] = useState(0)
  const atual = useRef(0)

  useEffect(() => {
    const de = atual.current
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      atual.current = valor
      setMostrado(valor)
      return
    }
    let quadro
    let inicio
    const passo = (t) => {
      inicio ??= t
      const p = Math.min(1, (t - inicio) / duracao)
      const v = de + (valor - de) * (1 - Math.pow(1 - p, 3)) // começa rápido e freia no fim
      atual.current = v
      setMostrado(v)
      if (p < 1) quadro = requestAnimationFrame(passo)
    }
    quadro = requestAnimationFrame(passo)
    return () => cancelAnimationFrame(quadro)
  }, [valor, duracao])

  return <span className="tabular-nums">{formatar(mostrado)}</span>
}
