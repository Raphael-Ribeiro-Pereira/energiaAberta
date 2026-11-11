import { ChartColumn, Moon, Radar, RotateCcw, Sun, Type, Zap } from 'lucide-react'
import { useApp } from '../estado.jsx'
import Folha from '../components/Folha.jsx'
import { fundoDaCor, iconeDaCor } from '../components/LinhaAparelho.jsx'

// Painel escondido para a apresentação: abre com 3 toques rápidos no logo
export default function ModoDemo() {
  const { demoAberto, fecharDemo, calor, alternarCalor, simularAlerta, modo, setModo, tema, setTema, sensor, setSensor, textoGrande, setTextoGrande, resetar } =
    useApp()

  // fecha = true: fecha o painel depois, para a plateia ver o efeito
  const botoes = [
    { nome: calor ? 'Desligar dia de calor' : 'Simular dia de calor', Icone: Sun, cor: 'var(--laranja)', acao: alternarCalor, fecha: true, ligado: calor },
    { nome: 'Disparar alerta', Icone: Zap, cor: 'var(--amarelo)', acao: simularAlerta, fecha: true },
    { nome: modo === 'completo' ? 'Mudar para Simples' : 'Mudar para Completo', Icone: ChartColumn, cor: 'var(--ciano)', acao: () => setModo(modo === 'completo' ? 'simples' : 'completo') },
    { nome: tema === 'escuro' ? 'Tema claro' : 'Tema escuro', Icone: tema === 'escuro' ? Sun : Moon, cor: 'var(--marca)', acao: () => setTema(tema === 'escuro' ? 'claro' : 'escuro') },
    { nome: sensor ? 'Desconectar sensor' : 'Conectar sensor', Icone: Radar, cor: 'var(--ciano)', acao: () => setSensor(!sensor), ligado: sensor },
    { nome: textoGrande ? 'Texto normal' : 'Texto maior', Icone: Type, cor: 'var(--bege-escuro)', acao: () => setTextoGrande(!textoGrande), ligado: textoGrande },
  ]

  return (
    <Folha aberta={demoAberto} aoFechar={fecharDemo} titulo="🎬 Modo demonstração">
      <p className="mb-3 font-semibold text-suave">Atalhos para a apresentação. Só aparece com 3 toques no logo.</p>
      <div className="grid grid-cols-2 gap-3">
        {botoes.map((b) => (
          <button
            key={b.nome}
            onClick={() => {
              b.acao()
              if (b.fecha) fecharDemo()
            }}
            className={`flex min-h-24 flex-col items-start justify-between gap-2 rounded-2xl border-2 p-3 text-left font-extrabold transition-transform active:scale-[.97] ${
              b.ligado ? 'border-amarelo bg-amarelo/15' : 'border-borda bg-fundo-2'
            }`}
          >
            <span className="grid size-10 place-items-center rounded-xl" style={{ background: fundoDaCor(b.cor), color: iconeDaCor(b.cor) }}>
              <b.Icone size={22} aria-hidden="true" />
            </span>
            {b.nome}
          </button>
        ))}
      </div>
      <button
        onClick={() => confirm('Resetar a demonstração? Apaga as escolhas e os interessados salvos neste aparelho.') && resetar()}
        className="botao mt-4 w-full border-2 border-laranja text-laranja"
      >
        <RotateCcw aria-hidden="true" /> Resetar demonstração
      </button>
    </Folha>
  )
}
