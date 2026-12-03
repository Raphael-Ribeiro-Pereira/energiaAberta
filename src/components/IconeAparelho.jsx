import { AirVent, Bath, CookingPot, Flame, Gamepad2, Lamp, Lightbulb, Microwave, Plug, Refrigerator, ShowerHead, Tv } from 'lucide-react'

// Desenho de cada aparelho da casa de demonstração, pelo nome
const icones = {
  'Ar-condicionado': AirVent, TV: Tv, Videogame: Gamepad2, Chuveiro: ShowerHead, 'Torneira elétrica': Bath, 'Aquecedor de ambiente': Flame,
  Geladeira: Refrigerator, 'Micro-ondas': Microwave, 'Cooktop · uma boca': CookingPot, 'Air fryer': CookingPot, 'Forno elétrico': Flame,
  'Defumador elétrico': Flame, 'Luz noturna': Lightbulb, 'Luz do teto': Lightbulb, 'Espelho LED': Lightbulb,
}
export const iconeDoAparelho = (nome) => icones[nome] ?? (nome.startsWith('Abajur') ? Lamp : Plug)
