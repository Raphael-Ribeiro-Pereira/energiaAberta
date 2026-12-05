import { useEffect, useState } from 'react'
import { ArrowRight, Check, ChevronRight, Lock, Radar, TriangleAlert, X } from 'lucide-react'
import { useApp } from '../estado.jsx'
import info from '../data/sensor.json'
import Tela from '../components/Tela.jsx'
import Icone from '../components/Icone.jsx'
import { iconeDaCor } from '../components/LinhaAparelho.jsx'

// Trilha de instalação: cada nível tem um manual em figuras e, no fim, "Conectar sensor" (simulado).
// Conectar um nível libera o próximo.
export default function Sensor() {
  const { sensor, nivel, setNivel, setSensor, ir } = useApp()
  const feitos = sensor ? info.niveis.findIndex((n) => n.id === nivel) + 1 : 0 // quantos níveis já conectados
  const [aberto, setAberto] = useState(Math.min(feitos, info.niveis.length - 1))

  return (
    <Tela titulo="Conectar sensor" subtitulo="Manual de instalação, nível por nível" voltar="mais">
      <ol className="mb-4 grid grid-cols-4 gap-2">
        {info.niveis.map((n, i) => {
          const feito = i < feitos
          const livre = i <= feitos
          return (
            <li key={n.id}>
              <button onClick={() => livre && setAberto(i)} disabled={!livre} aria-current={aberto === i ? 'step' : undefined}
                aria-label={`Nível ${i + 1}: ${n.nome}${feito ? ', conectado' : livre ? '' : ', bloqueado'}`}
                className={`flex w-full flex-col items-center gap-1 rounded-2xl p-2 transition ${aberto === i ? 'bg-fundo-2 ring-2 ring-marca' : ''} disabled:opacity-40`}>
                <span className={`grid size-11 place-items-center rounded-full text-lg font-black ${feito ? 'bg-ciano text-sobre-marca' : livre ? 'bg-marca text-sobre-marca' : 'bg-borda'}`}>
                  {feito ? <Check size={22} strokeWidth={3} aria-hidden="true" /> : livre ? i + 1 : <Lock size={18} aria-hidden="true" />}
                </span>
                <span className="text-center text-xs leading-tight font-extrabold sm:text-sm">{n.nome}</span>
              </button>
            </li>
          )
        })}
      </ol>

      <div className="mb-4 flex items-start gap-3 rounded-2xl border-2 border-laranja bg-laranja/10 p-3">
        <TriangleAlert size={26} aria-hidden="true" className="shrink-0" style={{ color: iconeDaCor('var(--laranja)') }} />
        <p className="font-bold">Não abra o quadro de luz. A instalação é SOMENTE por eletricista qualificado.</p>
      </div>

      <Manual key={aberto} indice={aberto} feito={aberto < feitos}
        aoConectar={() => { setNivel(info.niveis[aberto].id); setSensor(true) }}
        aoProximo={aberto < info.niveis.length - 1 ? () => { setAberto(aberto + 1); scrollTo({ top: 0, behavior: 'smooth' }) } : null}
        aoPainel={() => ir('inicio')} />
    </Tela>
  )
}

function Manual({ indice, feito, aoConectar, aoProximo, aoPainel }) {
  const n = info.niveis[indice]
  return (
    <div className="animate-entrar space-y-4">
      <section className="cartao">
        {indice === 0 && <Ilustracao />}
        <p className="text-sm font-extrabold text-marca uppercase">Nível {indice + 1}{indice > 0 && ' · precisa de instalador'}</p>
        <h2 className="text-2xl leading-tight font-black">{n.nome}: {n.resumo}</h2>
        <p className="font-semibold text-suave">{n.tempo}</p>
        <ul className="mt-3 space-y-1 font-semibold">
          {n.faz.map((x) => <li key={x} className="flex gap-2"><Check size={20} strokeWidth={3} aria-hidden="true" className="mt-0.5 shrink-0 text-ciano" />{x}</li>)}
          {n.naoFaz.map((x) => <li key={x} className="flex gap-2 text-suave"><X size={20} strokeWidth={3} aria-hidden="true" className="mt-0.5 shrink-0" />{x}</li>)}
        </ul>
      </section>

      <section className="cartao">
        <h3 className="text-xl font-black">Peças da caixa</h3>
        <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {n.equipamentos.map((p, i) => (
            <li key={p.nome} className="relative rounded-2xl border-2 border-dashed border-borda p-3 text-center">
              <span className="absolute top-1.5 left-2.5 text-sm font-black text-suave">{String.fromCharCode(65 + i)}</span>
              <Icone nome={p.icone} size={34} className="mx-auto text-marca" />
              <p className="mt-1 text-sm leading-tight font-bold">{p.nome}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="cartao">
        <h3 className="text-xl font-black">Passo a passo</h3>
        <ol className="mt-3 grid gap-3 sm:grid-cols-2">
          {n.manual.map((p, i) => (
            <li key={p.texto} className="animate-entrar overflow-hidden rounded-2xl border border-borda" style={{ animationDelay: `${i * 0.08}s` }}>
              <div className="relative flex h-28 items-center justify-center gap-2 bg-fundo-2">
                <span className="absolute top-2 left-2 grid size-9 place-items-center rounded-full bg-marca text-lg font-black text-sobre-marca">{i + 1}</span>
                {p.icones.map((ic, k) => (
                  <span key={ic} className="flex items-center gap-2">
                    {k > 0 && <ArrowRight size={20} aria-hidden="true" className="text-suave" />}
                    <span className="grid size-16 place-items-center rounded-2xl bg-cartao shadow"><Icone nome={ic} size={34} className={k === 0 ? 'text-amarelo' : 'text-ciano'} /></span>
                  </span>
                ))}
              </div>
              <p className="p-3 font-semibold">{p.texto}</p>
            </li>
          ))}
        </ol>
      </section>

      <Conectar indice={indice} feito={feito} aoConectar={aoConectar} aoProximo={aoProximo} aoPainel={aoPainel} />
    </div>
  )
}

// Conexão simulada: procura → conecta → check (e "subiu de nível" do 2 em diante)
function Conectar({ indice, feito, aoConectar, aoProximo, aoPainel }) {
  const [fase, setFase] = useState(feito ? 'pronto' : 'parado')
  const [agora, setAgora] = useState(false) // conectou nesta visita: mostra a comemoração
  useEffect(() => {
    if (fase !== 'conectando') return
    const t = setTimeout(() => { setFase('pronto'); setAgora(true); aoConectar() }, 2400)
    return () => clearTimeout(t)
  }, [fase, aoConectar])

  return (
    <section className="cartao text-center">
      {fase === 'parado' && (
        <>
          <p className="text-lg font-bold">Instalação pronta? Conecte o nível {indice + 1} ao app.</p>
          <button onClick={() => setFase('conectando')} className="botao mt-3 w-full bg-marca text-lg text-sobre-marca">
            <Radar aria-hidden="true" /> Conectar sensor
          </button>
        </>
      )}
      {fase === 'conectando' && (
        <div role="status">
          <div className="relative mx-auto my-3 grid size-40 place-items-center">
            {[0, 1, 2].map((i) => <span key={i} className="absolute inset-0 animate-radar rounded-full border-4 border-ciano" style={{ animationDelay: `${i * 0.5}s` }} />)}
            <span className="grid size-20 place-items-center rounded-full bg-marca text-sobre-marca shadow-xl"><Radar size={38} aria-hidden="true" className="animate-girar" /></span>
          </div>
          <p className="text-lg font-bold">Conectando o sensor…</p>
          <div className="mt-3 h-3 overflow-hidden rounded-full bg-fundo-2"><div className="h-full animate-carregar rounded-full bg-amarelo" /></div>
        </div>
      )}
      {fase === 'pronto' && (
        <div role="status">
          <span className="mx-auto grid size-20 animate-moeda place-items-center rounded-full bg-ciano text-sobre-marca shadow-xl">
            <Check size={44} strokeWidth={3.5} aria-hidden="true" />
          </span>
          <p className="mt-3 text-2xl font-black">Nível {indice + 1} conectado</p>
          {agora && indice > 0 && (
            <p className="mx-auto mt-2 w-fit animate-moeda rounded-full bg-amarelo px-4 py-1.5 text-lg font-black text-[#1E2226]" style={{ animationDelay: '0.35s' }}>
              ⬆ Você subiu para o Nível {indice + 1}!
            </p>
          )}
          {aoProximo
            ? <button onClick={aoProximo} className="botao mt-4 w-full bg-marca text-lg text-sobre-marca">Próximo nível <ChevronRight aria-hidden="true" /></button>
            : <button onClick={aoPainel} className="botao mt-4 w-full bg-marca text-lg text-sobre-marca">Ver meu painel</button>}
        </div>
      )}
    </section>
  )
}

// Desenho: quadro de luz com o sensor-alicate → ondas de Wi-Fi → celular
function Ilustracao() {
  return (
    <svg viewBox="0 0 280 124" className="w-full" aria-hidden="true">
      <rect x="10" y="18" width="84" height="98" rx="10" fill="var(--fundo-2)" stroke="var(--suave)" strokeWidth="2" />
      {[0, 1, 2].map((linha) =>
        [0, 1].map((coluna) => (
          <rect key={`${linha}-${coluna}`} x={24 + coluna * 30} y={46 + linha * 22} width="24" height="14" rx="3" fill="var(--cartao)" stroke="var(--suave)" strokeWidth="1.5" />
        )),
      )}
      <path d="M52 0 V 40" stroke="var(--texto)" strokeWidth="4" />
      <circle cx="52" cy="26" r="8" fill="none" stroke="var(--amarelo)" strokeWidth="5" className="raio-brilho" />
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={`M${122 + i * 22} 44 q 15 22 0 44`}
          fill="none"
          stroke="var(--ciano)"
          strokeWidth="5"
          strokeLinecap="round"
          className="onda"
          style={{ animationDelay: `${i * 0.25}s` }}
        />
      ))}
      <rect x="208" y="16" width="60" height="104" rx="12" fill="var(--marca)" />
      <rect x="215" y="28" width="46" height="80" rx="5" fill="var(--cartao)" />
      <path d="M242 46 l-10 20 h9 l-5 18 15-24 h-9 l6-14z" fill="var(--amarelo)" />
    </svg>
  )
}

