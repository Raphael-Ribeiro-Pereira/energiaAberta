import { useState } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react'
import { useApp } from '../estado.jsx'
import { destinosDaConta, etapasDoCaminho } from '../lib/conta'
import { brl, brl0, pct } from '../lib/formato'
import rota from '../data/rota.json'
import Icone from './Icone.jsx'

// 5 propostas de layout para o "Caminho da energia", todas com os mesmos números da conta.
// Em avaliação: a escolhida fica, as outras saem.

const FONTES = rota.fontes.filter((f) => rota.distribuidora.mix.includes(f.id))
const ETAPAS = [
  {
    id: 'geracao',
    nome: 'Geração',
    icone: 'Factory',
    cor: 'var(--g4)',
    onde: 'nas usinas',
    texto: `A energia é produzida nas usinas. Sua energia vem de: ${FONTES.map((f) => f.nome).join(' + ')} (mistura simulada).`,
  },
  ...rota.caminho.map((c, i) => ({ id: c.id, nome: c.nome, icone: c.icone, cor: ['var(--g3)', 'var(--g2)', 'var(--g1)'][i], onde: c.onde, texto: c.texto })),
]
const fundo = (cor, quanto = 18) => ({ background: `color-mix(in srgb, ${cor} ${quanto}%, var(--cartao))` })

function useCaminho() {
  const { dadosSemCalor: dados } = useApp()
  const { total } = dados.contaAnterior
  const passos = etapasDoCaminho(dados).map((e, i) => ({ ...ETAPAS[i], ...e }))
  return { passos, total, mes: dados.mesAnteriorNome, destinos: destinosDaConta(dados) }
}

function Fontes() {
  return (
    <div className="mt-3">
      <p className="font-bold text-suave">Sua energia vem de (mistura simulada):</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {FONTES.map((f) => (
          <span key={f.id} className="inline-flex items-center gap-2 rounded-full bg-fundo-2 px-3 py-1.5 font-bold">
            <Icone nome={f.icone} size={18} /> {f.nome}
          </span>
        ))}
      </div>
    </div>
  )
}

// 1 · Linha do tempo vertical (como o acompanhamento de entrega do iFood)
function LinhaDoTempo() {
  const { passos, total, mes } = useCaminho()
  const [aberto, setAberto] = useState(null)
  return (
    <div className="grid items-start gap-4 md:grid-cols-[1fr_1.4fr]">
      <section className="cartao min-w-0">
        <p className="font-bold text-suave">Conta de {mes}</p>
        <p className="text-5xl font-black">{brl(total)}</p>
        <p className="mt-2 text-lg font-semibold">Siga a energia da usina até a sua tomada. Em cada parada, uma parte da conta fica pelo caminho.</p>
        <Fontes />
      </section>
      <ol className="cartao min-w-0">
        {passos.map((p, i) => (
          <li key={p.id} className="relative flex gap-4 pb-6 last:pb-0">
            {i < passos.length - 1 && <span aria-hidden="true" className="absolute top-12 bottom-0 left-6 w-1 -translate-x-1/2 rounded-full" style={{ background: p.cor }} />}
            <span className="relative grid size-12 shrink-0 place-items-center rounded-full border-[3px]" style={{ ...fundo(p.cor, 25), borderColor: p.cor }}>
              <Icone nome={p.icone} size={24} />
            </span>
            <div className="min-w-0 flex-1">
              <button onClick={() => setAberto(aberto === i ? null : i)} aria-expanded={aberto === i} className="w-full text-left">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="text-xl font-black">{p.nome}</span>
                  <span className="text-xl font-black whitespace-nowrap tabular-nums">+{brl(p.valor)}</span>
                </span>
                <span className="mt-1 block font-semibold text-suave">{p.texto}</span>
                <span className="mt-2 flex items-center justify-between gap-2 font-bold">
                  <span>Conta até aqui: {brl(p.acumulado)}</span>
                  <ChevronDown size={20} aria-hidden="true" className={`shrink-0 transition-transform ${aberto === i ? 'rotate-180' : ''}`} />
                </span>
              </button>
              {aberto === i && (
                <ul className="mt-2 animate-entrar space-y-1 rounded-2xl bg-fundo-2 p-3 font-semibold">
                  {p.itens.map((it) => (
                    <li key={it.nome} className="flex justify-between gap-2">
                      <span>{it.nome}</span>
                      <span className="tabular-nums">{brl(it.valor)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

// 2 · Extrato (como o extrato de um app de banco): cada cobrança é uma linha, com o saldo somando
function Extrato() {
  const { passos, total, mes } = useCaminho()
  let saldo = 0
  const linhas = passos.flatMap((p) => p.itens.map((it) => ({ ...it, etapa: p, saldo: (saldo += it.valor) })))
  return (
    <section className="cartao mx-auto max-w-2xl">
      <div className="flex items-end justify-between gap-3 border-b-2 border-borda pb-3">
        <div>
          <p className="font-bold text-suave">Extrato da conta de {mes}</p>
          <p className="text-lg font-semibold">Da usina até a sua casa, linha por linha</p>
        </div>
        <p className="text-3xl font-black whitespace-nowrap">{brl(total)}</p>
      </div>
      <table className="mt-2 w-full">
        <thead className="text-left text-suave">
          <tr>
            <th className="py-2 font-bold">Cobrança</th>
            <th className="py-2 text-right font-bold">Valor</th>
            <th className="py-2 text-right font-bold">Soma</th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {linhas.map((l) => (
            <tr key={l.nome} className="border-t border-dashed border-borda">
              <td className="py-2.5 pr-2">
                <span className="block leading-tight font-extrabold">{l.nome}</span>
                <span className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-bold text-suave">
                  <span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: l.etapa.cor }} /> {l.etapa.nome}
                </span>
              </td>
              <td className="py-2.5 text-right font-extrabold whitespace-nowrap">{brl(l.valor)}</td>
              <td className="py-2.5 pl-2 text-right font-semibold whitespace-nowrap text-suave">{brl(l.saldo)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t-2 border-texto">
            <td className="py-3 text-lg font-black">Total a pagar</td>
            <td />
            <td className="py-3 text-right text-lg font-black whitespace-nowrap">{brl(total)}</td>
          </tr>
        </tfoot>
      </table>
    </section>
  )
}

// 3 · De cada R$ 100 (gráfico de quadradinhos): 100 quadrados = a conta inteira
function DeCada100() {
  const { destinos, total } = useCaminho()
  const [destaque, setDestaque] = useState(null)
  // quantos quadrados cada destino ganha (maiores restos), somando exatamente 100
  const brutos = destinos.map((x) => (x.valor / total) * 100)
  const quadros = brutos.map(Math.floor)
  brutos
    .map((b, i) => [b - Math.floor(b), i])
    .sort((a, b) => b[0] - a[0])
    .slice(0, 100 - quadros.reduce((a, b) => a + b, 0))
    .forEach(([, i]) => quadros[i]++)
  const celulas = destinos.flatMap((x, i) => Array(quadros[i]).fill(x))
  const atual = destinos.find((x) => x.id === destaque)
  return (
    <div className="grid items-start gap-4 md:grid-cols-[1fr_1fr]">
      <section className="cartao min-w-0">
        <p className="text-2xl leading-tight font-black">
          {atual ? (
            <>
              De cada R$ 100, <span className="whitespace-nowrap">R$ {quadros[destinos.indexOf(atual)]}</span> vão para: {atual.nome}
            </>
          ) : (
            'De cada R$ 100 da sua conta, para onde vai o dinheiro?'
          )}
        </p>
        <div className="mt-4 grid grid-cols-10 gap-1" aria-hidden="true">
          {celulas.map((x, i) => (
            <span
              key={i}
              className="aspect-square rounded-[4px] transition-opacity duration-300"
              style={{ background: x.cor, opacity: destaque && x.id !== destaque ? 0.15 : 1 }}
            />
          ))}
        </div>
        <p className="mt-2 font-semibold text-suave">Cada quadradinho é R$ 1 de cada R$ 100. Toque num item ao lado.</p>
      </section>
      <ul className="cartao min-w-0 space-y-1">
        {destinos.map((x, i) => (
          <li key={x.id}>
            <button
              onClick={() => setDestaque(destaque === x.id ? null : x.id)}
              aria-pressed={destaque === x.id}
              className={`flex min-h-12 w-full items-center gap-3 rounded-2xl px-2 text-left ${destaque === x.id ? 'bg-fundo-2' : ''}`}
            >
              <span aria-hidden="true" className="size-5 shrink-0 rounded-md" style={{ background: x.cor }} />
              <span className="min-w-0 flex-1 font-bold">{x.nome}</span>
              <span className="text-right whitespace-nowrap">
                <b className="block font-black">R$ {quadros[i]}</b>
                <span className="text-sm font-semibold text-suave">{brl(x.valor)} na sua conta</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

// 4 · Histórias (como os stories do Instagram): uma parada por vez, em tela cheia
function Historias() {
  const { passos, total } = useCaminho()
  const [i, setI] = useState(0)
  const p = passos[i]
  const ultimo = i === passos.length - 1
  return (
    <section className="mx-auto max-w-md">
      <div className="mb-3 flex gap-1.5" aria-hidden="true">
        {passos.map((x, k) => (
          <span key={x.id} className="h-1.5 flex-1 overflow-hidden rounded-full bg-borda">
            <span className="block h-full rounded-full transition-[width] duration-500" style={{ width: k <= i ? '100%' : '0%', background: 'var(--texto)' }} />
          </span>
        ))}
      </div>
      <article key={p.id} className="flex min-h-[30rem] animate-entrar flex-col rounded-3xl border-2 p-6 shadow-lg" style={{ ...fundo(p.cor, 22), borderColor: p.cor }}>
        <p className="font-black tracking-wide uppercase">
          Parada {i + 1} de {passos.length}
        </p>
        <span className="mt-4 grid size-24 place-items-center rounded-3xl bg-cartao shadow-md">
          <Icone nome={p.icone} size={52} />
        </span>
        <h2 className="mt-4 text-4xl leading-tight font-black">{p.nome}</h2>
        <p className="mt-2 text-lg font-semibold">{p.texto}</p>
        <div className="mt-auto pt-6">
          <p className="text-lg font-bold">Ficam {p.onde}:</p>
          <p className="text-5xl font-black tabular-nums">{brl(p.valor)}</p>
          <p className="mt-4 font-bold">
            Conta até aqui: {brl(p.acumulado)} de {brl(total)}
          </p>
          <span className="mt-1 block h-3 overflow-hidden rounded-full bg-cartao">
            <span className="block h-full rounded-full bg-texto transition-[width] duration-700" style={{ width: `${(p.acumulado / total) * 100}%` }} />
          </span>
        </div>
      </article>
      <div className="mt-3 flex gap-3">
        <button onClick={() => setI(i - 1)} disabled={i === 0} className="botao flex-1 bg-fundo-2 disabled:opacity-40">
          <ChevronLeft aria-hidden="true" /> Anterior
        </button>
        <button onClick={() => setI(ultimo ? 0 : i + 1)} className="botao flex-[2] bg-marca text-lg text-sobre-marca">
          {ultimo ? (
            <>
              <RotateCcw aria-hidden="true" /> Ver de novo
            </>
          ) : (
            <>
              Próxima parada <ChevronRight aria-hidden="true" />
            </>
          )}
        </button>
      </div>
    </section>
  )
}

// 5 · Linha de metrô com barras: as 4 paradas lado a lado, a altura da barra é o quanto fica em cada uma
const NOME_CURTO = { geracao: 'Usina', transmissao: 'Linhas', distribuicao: 'Rede local', casa: 'Casa' }
function Metro() {
  const { passos, total, mes } = useCaminho()
  const [sel, setSel] = useState(0)
  const maior = Math.max(...passos.map((p) => p.valor))
  const p = passos[sel]
  return (
    <div className="space-y-4">
      <section className="cartao">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-xl font-black">Quanto fica em cada parada</h2>
          <p className="font-bold text-suave">
            Conta de {mes}: <b className="text-texto">{brl(total)}</b>
          </p>
        </div>
        <div className="mt-4 grid grid-cols-4 gap-2">
          {passos.map((x, k) => (
            <button key={x.id} onClick={() => setSel(k)} aria-pressed={sel === k} className="flex flex-col items-center text-center">
              <span className="font-black whitespace-nowrap tabular-nums">
                <span className="sm:hidden">{brl0(x.valor)}</span>
                <span className="hidden sm:inline">{brl(x.valor)}</span>
              </span>
              <span className="mt-1 flex h-40 w-full items-end justify-center">
                <span
                  className="w-3/4 rounded-t-xl transition-opacity"
                  style={{ height: `${(x.valor / maior) * 100}%`, background: x.cor, opacity: sel === k ? 1 : 0.45 }}
                />
              </span>
              <span className="relative mt-3 flex w-full justify-center">
                <span aria-hidden="true" className="absolute top-1/2 h-1.5 -translate-y-1/2 bg-texto" style={{ left: k === 0 ? '50%' : '-0.25rem', right: k === passos.length - 1 ? '50%' : '-0.25rem' }} />
                <span className={`relative grid size-11 place-items-center rounded-full border-[3px] bg-cartao ${sel === k ? 'scale-110' : ''}`} style={{ borderColor: x.cor }}>
                  <Icone nome={x.icone} size={20} />
                </span>
              </span>
              {/* no celular os 4 nomes completos não cabem lado a lado */}
              <span className={`mt-2 leading-tight font-extrabold ${sel === k ? '' : 'text-suave'}`}>
                <span className="sm:hidden">{NOME_CURTO[x.id]}</span>
                <span className="hidden sm:inline">{x.nome}</span>
              </span>
            </button>
          ))}
        </div>
        <span aria-hidden="true" className="mt-5 flex h-4 overflow-hidden rounded-full">
          {passos.map((x) => (
            <span key={x.id} style={{ flex: x.valor, background: x.cor }} />
          ))}
        </span>
        <p className="mt-1 font-semibold text-suave">A conta inteira: {passos.map((x) => `${x.nome} ${pct(x.valor / total)}`).join(' · ')}</p>
      </section>
      <section key={p.id} className="cartao animate-entrar border-l-8" style={{ borderLeftColor: p.cor }}>
        <h3 className="text-xl font-black">
          {p.nome}: {brl(p.valor)}
        </h3>
        <p className="mt-1 text-lg font-semibold">{p.texto}</p>
        {p.itens.length > 1 && (
          <ul className="mt-2 space-y-1 font-semibold">
            {p.itens.map((it) => (
              <li key={it.nome} className="flex justify-between gap-2">
                <span>{it.nome}</span>
                <span className="tabular-nums">{brl(it.valor)}</span>
              </li>
            ))}
          </ul>
        )}
        {sel === 0 && <Fontes />}
      </section>
    </div>
  )
}

export const PROPOSTAS = [
  { nome: 'Linha do tempo', ideia: 'Como acompanhar uma entrega no iFood: as 4 paradas em fila, cada uma com quanto custou e a conta até ali.', Tela: LinhaDoTempo },
  { nome: 'Extrato', ideia: 'Como o extrato do banco: cada cobrança é uma linha, com a soma crescendo até o total. Nada de mapa.', Tela: Extrato },
  { nome: 'De cada R$ 100', ideia: '100 quadradinhos coloridos são a conta inteira. Toque num item e ele se destaca.', Tela: DeCada100 },
  { nome: 'Histórias', ideia: 'Como os stories do Instagram: uma parada por vez, em tela cheia, com número grande.', Tela: Historias },
  { nome: 'Metrô com barras', ideia: 'As 4 paradas numa linha de metrô; a altura da barra mostra quanto fica em cada uma.', Tela: Metro },
]
