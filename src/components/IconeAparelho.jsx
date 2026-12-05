import { CookingPot, Flame, Lightbulb, Microwave, Plug, Refrigerator, ShowerHead, Snowflake, Tv } from 'lucide-react'

// Desenho de cada aparelho da casa de demonstração, pelo nome
const icones = {
  TV: Tv, 'Chuveiro elétrico': ShowerHead, Geladeira: Refrigerator, Freezer: Snowflake, 'Micro-ondas': Microwave,
  Cooktop: CookingPot, 'Forno elétrico': Flame, 'Luz LED': Lightbulb,
}
export const iconeDoAparelho = (nome) => icones[nome] ?? Plug
