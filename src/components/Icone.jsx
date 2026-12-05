import {
  AirVent, Bath, BedDouble, Cable, Coins, CookingPot, Droplets, Factory, Flag, Flame, Gauge, HardHat, House, Landmark, Lightbulb, Lock,
  Microwave, PawPrint, Plug, Power, Radar, Refrigerator, ShieldCheck, Shirt, ShowerHead, Smartphone, Sofa, Sun, Tv, UtilityPole, WashingMachine, Waves, Wifi,
  Wind, Wrench, Zap,
} from 'lucide-react'

// Converte o nome do ícone escrito nos arquivos JSON (ex.: "ShowerHead") no desenho
const icones = {
  AirVent, Bath, BedDouble, Cable, Coins, CookingPot, Droplets, Factory, Flag, Flame, Gauge, HardHat, House, Landmark, Lightbulb, Lock,
  Microwave, PawPrint, Plug, Power, Radar, Refrigerator, ShieldCheck, Shirt, ShowerHead, Smartphone, Sofa, Sun, Tv, UtilityPole, WashingMachine, Waves, Wifi,
  Wind, Wrench, Zap,
}

export default function Icone({ nome, ...props }) {
  const Desenho = icones[nome] ?? Zap
  return <Desenho aria-hidden="true" {...props} />
}
