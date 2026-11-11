import { useApp } from '../estado.jsx'

// Interruptor de luz que troca o tema: luz acesa = tema claro, luz apagada = tema escuro
export default function Interruptor() {
  const { tema, setTema } = useApp()
  const aceso = tema === 'claro'
  return (
    <button
      onClick={() => setTema(aceso ? 'escuro' : 'claro')}
      aria-label={aceso ? 'Apagar a luz (tema escuro)' : 'Acender a luz (tema claro)'}
      title={aceso ? 'Apagar a luz (tema escuro)' : 'Acender a luz (tema claro)'}
      className="grid h-12 w-10 place-items-center"
    >
      {/* espelho do interruptor */}
      <span className="flex h-11 w-8 flex-col items-center justify-center rounded-lg border-2 border-borda bg-cartao shadow-inner">
        {/* tecla: sobe e acende quando a luz está ligada */}
        <span
          className={`block h-6 w-4 rounded-[5px] transition-all duration-300 ${
            aceso ? '-translate-y-1 bg-amarelo shadow-[0_0_12px_var(--amarelo)]' : 'translate-y-1 bg-suave/50'
          }`}
        />
      </span>
    </button>
  )
}
