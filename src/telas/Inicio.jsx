import { Fragment, useEffect, useRef, useState } from 'react'
import { Area, AreaChart, Bar, BarChart, Cell, LabelList, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { CalendarDays, ChartColumn, ChevronRight, Clock, Flag, House, Lightbulb, Moon, Plug, Radar, Scale, Sun, Zap } from 'lucide-react'
import { useApp } from '../estado.jsx'
import { COR_OUTROS, MEDIA_CASAS_PARECIDAS } from '../lib/simulador'
import { brl, brl0, DIAS_SEMANA, kwh, num, pct } from '../lib/formato'
import { dicaGrafico, eixo } from '../lib/graficos'
import { usePainelRemoto } from '../lib/usePainelRemoto'
import { consumoDaSessao, comodos as comodosRemotos } from '../lib/casaDemo'
import ValoresGrafico from '../components/ValoresGrafico.jsx'
import Tela from '../components/Tela.jsx'
import Faisca from '../components/Faisca.jsx'
import fatura from '../data/fatura.json'
import { parteNaPonta } from '../lib/conta'
import { iconeDoAparelho } from '../components/IconeAparelho.jsx'
import Segmentos from '../components/Segmentos.jsx'
import LinhaAparelho, { iconeDaCor } from '../components/LinhaAparelho.jsx'
import Folha from '../components/Folha.jsx'
import DetalheAparelho from '../components/DetalheAparelho.jsx'
import { RAIO } from '../components/Logo.jsx'

const saudacao = (hora) => (hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite')

// Tela inicial (painel). Tem dois jeitos: Simples (o essencial) e Completo (gráficos e análises).
export default function Inicio() {
  const { dados: d, modo, setModo, calor, inicioAoVivo, chavePainel, vincularPainel, rascunhoAlterado, aplicadaSalva, ir } = useApp()
  const { estado, erro } = usePainelRemoto(chavePainel)
  const consumo = estado && consumoDaSessao(estado)
  const [abertoId, setAbertoId] = useState(null)
  // Quando o celular fecha o mês, o relatório abre sozinho (só para fechamentos novos)
  const fechamentoVisto = useRef(null)
  const numeroFechamento = estado ? (estado.fechamento?.numero ?? 0) : null
  useEffect(() => {
    if (numeroFechamento === null) return
    if (fechamentoVisto.current !== null && numeroFechamento > fechamentoVisto.current) ir('relatorio')
    fechamentoVisto.current = numeroFechamento
  }, [numeroFechamento, ir])
  const aberto = d.porAparelho.find((a) => a.id === abertoId)

  return (
    <Tela ampla>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-black">{saudacao(new Date().getHours())}</h1>
        <Segmentos
          rotulo="Jeito de ver o painel"
          valor={modo}
          aoMudar={setModo}
          opcoes={[
            { id: 'simples', nome: 'Simples' },
            { id: 'completo', nome: 'Completo' },
          ]}
        />
      </div>
      {!inicioAoVivo && d.casa && !aplicadaSalva && <p role="alert" className="mb-3">Esta fatura está na memória da aba. Acesse Minha casa para exportar seus dados.</p>}
      {!inicioAoVivo && d.casa && rascunhoAlterado && <p className="mb-3">Você está vendo a última fatura aplicada. <a className="font-bold text-marca underline" href="#/casa/resultado">Revisar mudanças do rascunho</a></p>}
      {inicioAoVivo && erro && <p role="alert" className="mb-3">{erro}</p>}
      {/* celular: uma coluna · PC: duas colunas de altura parecida (sem buraco embaixo do valor) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.1fr_1fr]">
        <div className="flex flex-col gap-4">
          {/* no PC, o valor e a dica crescem até as duas colunas terminarem juntas */}
          <div className="flex-1 [&>section]:h-full">{inicioAoVivo ? consumo ? <Destaque consumo={consumo} status={statusDoControle(estado, consumo)} /> : !erro && <p role="status" className="cartao">Buscando a fatura da casa…</p> : d.casa ? <DestaqueCasa /> : <Destaque />}</div>
          {!inicioAoVivo && calor && <CartaoCalor />}
        </div>
        <div className="flex flex-col gap-4">
          {d.casa && !inicioAoVivo ? <PainelCasa abrir={setAbertoId} /> : <>
            <div className="flex-1 [&>section]:h-full"><DicaDaSemana /></div>
            {/* quem mais pesou, comparação com o mês anterior e gráficos ficam no relatório */}
            <CartaoRelatorio aoVivo={inicioAoVivo} />
          </>}
        </div>
      </div>
      <h2 className="mt-8 mb-3 text-lg font-black">Atalhos</h2>
      <Atalhos />
      <Folha aberta={!!aberto} aoFechar={() => setAbertoId(null)} titulo={aberto?.nomeCompleto ?? aberto?.nome}>
        {aberto && <DetalheAparelho ap={aberto} />}
      </Folha>
    </Tela>
  )
}

// Cartão grande do topo: quanto a conta deve dar (padrão "saldo em destaque" de apps de banco)
// O que está ligado agora, em ícones. Quem fica sempre ligado (geladeira) vai à parte, mais apagado.
function Ligados({ itens }) {
  const sempre = itens.filter((a) => a.automatico)
  const agora = itens.filter((a) => !a.automatico)
  const Icone = ({ a, fraco }) => {
    const Desenho = iconeDoAparelho(a.nome)
    return (
      <li title={`${a.nome} · ${comodosRemotos[a.comodo].nome} · ${num(a.watts)} W`} className="animate-entrar">
        <span className={`grid size-11 place-items-center rounded-2xl ${fraco ? 'bg-white/10 text-white/60' : 'bg-amarelo text-[#1E2226]'}`}>
          <Desenho size={22} aria-hidden="true" />
        </span>
        <span className="sr-only">{a.nome}, {comodosRemotos[a.comodo].nome}</span>
      </li>
    )
  }
  return (
    <div className="mt-4 flex flex-wrap items-end gap-x-4 gap-y-3">
      <div className="min-w-0 flex-1">
        <p className="mb-1.5 text-sm font-bold text-white/85">{agora.length ? `Ligados agora · ${agora.length}` : 'Nada ligado agora'}</p>
        <ul className="flex flex-wrap gap-2">{agora.map((a) => <Icone key={a.id} a={a} />)}</ul>
      </div>
      {sempre.length > 0 && (
        <div className="shrink-0 border-l border-white/20 pl-4">
          <p className="mb-1.5 text-sm font-bold text-white/60">Sempre ligados</p>
          <ul className="flex gap-2">{sempre.map((a) => <Icone key={a.id} a={a} fraco />)}</ul>
        </div>
      )}
    </div>
  )
}

function Destaque({ consumo, status }) {
  const { dados: d, modo, calor } = useApp()
  return (
    <section className="relative flex flex-col overflow-hidden rounded-3xl p-5 pb-10 text-white shadow-xl" style={{ background: 'linear-gradient(140deg, var(--heroi-1), var(--heroi-2))' }}>
      {/* linhas de energia correndo no fundo */}
      <svg aria-hidden="true" viewBox="0 0 400 80" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-7 w-full opacity-30">
        <path d="M0 50 C 60 10, 110 80, 170 45 S 290 15, 400 50" fill="none" stroke="var(--amarelo)" strokeWidth="3" strokeDasharray="2 12" strokeLinecap="round" className="traco-fluindo" />
        <path d="M0 64 C 70 34, 130 92, 200 60 S 320 32, 400 64" fill="none" stroke="#8CCBDD" strokeWidth="2.5" strokeDasharray="1 13" strokeLinecap="round" className="traco-fluindo [animation-duration:2.3s]" />
      </svg>
      {/* raio grande, brilhando */}
      <svg aria-hidden="true" viewBox="0 0 64 64" className="raio-brilho pointer-events-none absolute -top-3 -right-6 size-40 opacity-25">
        <path d={RAIO} fill="var(--amarelo)" />
      </svg>
      {!consumo && calor && <Sun aria-hidden="true" className="absolute top-4 right-4 animate-girar text-amarelo [animation-duration:6s]" size={42} />}

      <p className="relative text-lg font-bold text-white/85">{consumo ? 'Sua fatura da casa ao vivo' : modo === 'simples' ? `Sua conta de ${d.mesNome} deve ficar em` : `Previsão da conta de ${d.mesNome}`}</p>
      <p className="relative mt-1 text-[clamp(2.5rem,11vw,3.75rem)] leading-none font-black tracking-tight">
        {brl(consumo ? consumo.custo : d.conta.total)}
      </p>
      {consumo ? <div className="relative mt-3">
        <p className="text-lg font-bold">{kwh(consumo.kwh, 3)} acumulados · {num(consumo.watts)} W agora</p>
        <Ligados itens={consumo.ligados} />
        {status && <p className="mt-3 text-sm text-white/75" role="status">{status}</p>}
      </div> : <>
      <p className="relative mt-1 text-lg font-bold text-white/85">
        {brl(d.conta.energia)} de energia + {brl(d.conta.taxas.total)} de taxas
      </p>
      <div className="relative mt-auto pt-5">
        <div className="flex justify-between text-sm font-bold text-white/85">
          <span>Energia até agora: {brl0(d.reaisAteHoje)}</span>
          <span>
            Dia {d.diaHoje} de {d.diasNoMes}
          </span>
        </div>
        <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-white/20">
          <div className="h-full rounded-full bg-amarelo shadow-[0_0_10px_var(--amarelo)]" style={{ width: pct(d.diaHoje / d.diasNoMes) }} />
        </div>
      </div>
      {modo === 'completo' && (
        <div className="relative mt-4 grid grid-cols-2 gap-2 text-sm font-bold">
          <span className="flex items-center gap-1.5 rounded-xl bg-white/10 p-2">
            <Zap size={16} aria-hidden="true" className="shrink-0" /> {kwh(d.kwhPrevisto)} previstos
          </span>
          <span className="flex items-center gap-1.5 rounded-xl bg-white/10 p-2">
            <CalendarDays size={16} aria-hidden="true" className="shrink-0" /> {kwh(d.mediaDiaria, 1)} por dia
          </span>
        </div>
      )}
      </>}
    </section>
  )
}

// Uma linha sobre o celular conectado e o último comando
function statusDoControle(estado, consumo) {
  const conexao = estado.conectado ? 'Celular conectado' : estado.celularEntrou ? 'Aguardando o celular reconectar' : estado.codigo ? 'Aguardando o celular escanear o QR' : 'Controle encerrado'
  const acao = estado.ultimaAcao
  const alterado = consumo.itens.find((ap) => ap.id === acao?.id)
  const ultimo = !acao ? '' : acao.tipo === 'finalizar' ? 'mês fechado' : alterado ? alterado.nome + (acao.ligar ? ' ligado' : ' desligado') : 'avanço de ' + num(acao.horas) + ' h'
  return conexao + (ultimo ? ' · último comando: ' + ultimo : '')
}

// Atalho para o relatório do mês (no lugar das listas que antes ficavam no Início)
function CartaoRelatorio({ aoVivo }) {
  const { ir } = useApp()
  return <Atalho Desenho={ChartColumn} titulo="Relatório do mês" texto={aoVivo ? 'Feche o mês no celular e ele abre aqui' : 'Quem mais pesou, comparação e dicas'} aoTocar={() => ir('relatorio')} />
}

function Atalho({ Desenho, titulo, texto, aoTocar }) {
  return (
    <button onClick={aoTocar} className="cartao flex h-full w-full items-center gap-3 text-left">
      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-marca text-sobre-marca">
        <Desenho size={24} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-lg leading-tight font-extrabold">{titulo}</span>
        <span className="text-sm font-semibold text-suave">{texto}</span>
      </span>
      <ChevronRight className="shrink-0 text-suave" aria-hidden="true" />
    </button>
  )
}

// Modo "casa": a conta que a pessoa digitou (sem previsão: só existe a fatura do mês)
function DestaqueCasa() {
  const { dados: d } = useApp()
  return (
    <section className="rounded-3xl p-5 text-white shadow-xl" style={{ background: 'linear-gradient(140deg, var(--heroi-1), var(--heroi-2))' }}>
      <p className="text-lg font-bold text-white/85">Sua conta de {d.mesNome}</p>
      <p className="mt-1 text-[clamp(2.5rem,11vw,3.75rem)] leading-none font-black tracking-tight">{brl(d.conta.total)}</p>
      <p className="mt-1 text-lg font-bold text-white/85">
        {brl(d.conta.energia)} de energia + {brl(d.conta.taxas.total)} de taxas
      </p>
      <p className="mt-3 font-bold text-white/85">{kwh(d.kwhPrevisto)} na fatura</p>
    </section>
  )
}

function PainelCasa({ abrir }) {
  const { dados: d, modo, ir } = useApp()
  return (
    <>
      <QuemMaisPesa abrir={abrir} />
      {modo === 'completo' && (
        <div className="grid grid-cols-2 gap-3">
          <Indicador titulo="Soma dos aparelhos" valor={kwh(d.kwhEstimado)} detalhe="estimativa do mês" />
          <Indicador titulo="Aparelhos em espera" valor={brl0(d.fantasmaReais)} detalhe={`por mês · ${num(d.fantasmaW)} W (estimativa)`} />
        </div>
      )}
      <button onClick={() => ir('casa/resultado')} className="botao w-full bg-fundo-2 text-marca">
        Ver o resultado da minha casa <ChevronRight size={20} aria-hidden="true" />
      </button>
    </>
  )
}

function CartaoCalor() {
  const { dados: d, dadosSemCalor } = useApp()
  return (
    <section className="cartao flex items-center gap-3 border-2 border-laranja bg-laranja/10">
      <Faisca humor="calor" tamanho={46} />
      <p className="font-semibold">
        <b>Dia de calor.</b> Com o ar-condicionado ligado por mais tempo, a previsão subiu <b>{brl0(d.conta.total - dadosSemCalor.conta.total)}</b>.{' '}
        <span className="text-suave">(simulação)</span>
      </p>
    </section>
  )
}

function QuemMaisPesa({ abrir }) {
  const { dados: d } = useApp()
  return (
    <section className="cartao">
      <h2 className="text-xl font-black">Quem mais pesa na energia</h2>
      <ul className="mt-2 space-y-1">
        {d.porAparelho.slice(0, 3).map((ap) => (
          <li key={ap.id}>
            <LinhaAparelho ap={ap} aoTocar={() => abrir(ap.id)} />
          </li>
        ))}
      </ul>
      <VerComodos />
    </section>
  )
}

function VerComodos() {
  const { ir } = useApp()
  return (
    <button onClick={() => ir('relatorio')} className="botao mt-3 w-full bg-fundo-2 text-marca">
      Ver o relatório do mês <ChevronRight size={20} aria-hidden="true" />
    </button>
  )
}

// ---------- Dica da semana ----------
// Dicas montadas com os dados simulados da casa: horário de ponta, distribuidora e possível fuga.
export function DicaDaSemana() {
  const { dados: d } = useApp()
  const dicas = montarDicas(d)
  const semana = Math.floor(d.agora.getTime() / (7 * 864e5)) // muda a dica de abertura toda semana
  const [n, setN] = useState(semana % dicas.length)
  const dica = dicas[n]
  return (
    <section className="cartao flex flex-col border-amarelo/70" aria-live="polite">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-sm font-black tracking-wide text-marca uppercase">
          <span className="vivo" style={{ '--vezes': 3 }}>
            <Lightbulb size={18} aria-hidden="true" />
          </span>
          Dica da semana
        </p>
        <span className="text-sm font-bold text-suave">
          {n + 1} de {dicas.length}
        </span>
      </div>
      <div key={n} className="mt-3 flex animate-entrar items-start gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-amarelo/20">
          <dica.Icone size={24} aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-lg leading-tight font-black">{dica.titulo}</h2>
          <p className="mt-1 font-semibold text-suave">{dica.texto}</p>
        </div>
      </div>
      {/* o botão fica sempre no rodapé, mesmo quando o cartão cresce */}
      <div className="mt-auto pt-4">
        <button onClick={() => setN((n + 1) % dicas.length)} className="botao min-h-11 w-full bg-fundo-2 text-marca">
          Próxima dica <ChevronRight size={20} aria-hidden="true" />
        </button>
      </div>
    </section>
  )
}

export function montarDicas(d) {
  const ponta = parteNaPonta(d)
  const madrugadaW = (d.diaTipico.filter((h) => h.hora >= 2 && h.hora <= 4).reduce((s, h) => s + h.kwh, 0) / 3) * 1000
  const madrugadaReais = d.emReais((madrugadaW / 1000) * 24 * 30)
  return [
    {
      Icone: Clock,
      titulo: `${pct(ponta)} do seu gasto é entre 18h e 21h`,
      texto:
        'Esse é o horário de ponta, quando a rede está mais carregada. Na Tarifa Branca (opcional), o kWh nesse horário custa bem mais. Deixar banho e máquina de lavar para fora dele ajuda. O horário exato varia por distribuidora.',
    },
    {
      Icone: Flag,
      titulo: `Bandeira ${fatura.bandeira.cor} na sua distribuidora`,
      texto: `Na ${fatura.distribuidora}, a bandeira deste mês acrescenta ${brl(d.conta.taxas.bandeira)} na conta (exemplo). Em bandeira amarela ou vermelha, cada kWh fica mais caro: é a hora de segurar o ar-condicionado e encurtar o banho.`,
    },
    {
      Icone: Moon,
      titulo: `De madrugada a casa ainda usa ${num(madrugadaW)} W`,
      texto: `Isso dá cerca de ${brl0(madrugadaReais)} por mês, quase tudo geladeira e aparelhos em espera. Se esse número subir sem motivo, tire da tomada o que não precisa ficar ligado e veja se ele cai. Se não cair, chame um eletricista. Não abra o quadro de luz.`,
    },
    {
      Icone: Plug,
      titulo: `${brl0(d.fantasmaReais)} por mês com aparelhos "desligados"`,
      texto: 'Roteador, carregadores e TV em stand-by gastam o dia inteiro. Uma régua com botão corta esse consumo de uma vez.',
    },
  ]
}

function Indicador({ titulo, valor, detalhe }) {
  return (
    <div className="cartao p-4">
      <p className="text-sm font-bold text-suave">{titulo}</p>
      <p className="mt-1 text-2xl leading-tight font-black tabular-nums">{valor}</p>
      <p className="mt-1 text-sm font-semibold text-suave">{detalhe}</p>
    </div>
  )
}

function Grafico({ titulo, texto, altura = 'h-60', children, rodape, tabela }) {
  return (
    <section className="cartao">
      <h2 className="text-xl font-black">{titulo}</h2>
      {texto && <p className="font-semibold text-suave">{texto}</p>}
      <div className={`mt-3 ${altura}`}>
        <ResponsiveContainer>{children}</ResponsiveContainer>
      </div>
      {rodape}
      {tabela && <ValoresGrafico titulo={titulo} {...tabela}/>}
    </section>
  )
}

function Legenda({ itens }) {
  return (
    <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm font-bold">
      {itens.map(({ nome, cor }) => (
        <li key={nome} className="flex items-center gap-1.5">
          <span className="size-3 rounded-full" style={{ background: cor }} />
          {nome}
        </li>
      ))}
    </ul>
  )
}

export function PorAparelho30Dias() {
  const { dados: d } = useApp()
  const top = d.principais // ordem fixa: a mesma cor fica sempre na mesma faixa
  const serie = d.ultimos30.map((dia) => {
    const ponto = { dia: `${dia.data.getDate()}/${dia.data.getMonth() + 1}`, outros: dia.total }
    top.forEach((ap) => {
      ponto[ap.id] = dia.porAparelho[ap.id]
      ponto.outros -= dia.porAparelho[ap.id]
    })
    return ponto
  })
  return (
    <Grafico
      titulo="Consumo por aparelho"
      tabela={{colunas: ['Dia', ...top.map(ap => ap.nome), 'Outros'], linhas: serie.map(p => [p.dia, ...top.map(ap => kwh(p[ap.id], 2)), kwh(p.outros, 2)])}}
      texto="Últimos 30 dias, em kWh por dia"
      rodape={<Legenda itens={[...top.map((ap) => ({ nome: ap.nome, cor: ap.cor })), { nome: 'Outros', cor: COR_OUTROS }]} />}
    >
      <AreaChart data={serie} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
        <XAxis dataKey="dia" interval={6} {...eixo} />
        <YAxis width={30} {...eixo} />
        <Tooltip {...dicaGrafico} formatter={(v) => kwh(v, 1)} />
        {/* contorno na cor do cartão: separa as faixas sem desenhar borda */}
        {top.map((ap) => (
          <Area key={ap.id} dataKey={ap.id} name={ap.nome} stackId="1" type="monotone" stroke="var(--cartao)" strokeWidth={2} fill={ap.cor} fillOpacity={0.9} />
        ))}
        <Area dataKey="outros" name="Outros" stackId="1" type="monotone" stroke="var(--cartao)" strokeWidth={2} fill={COR_OUTROS} fillOpacity={0.9} />
      </AreaChart>
    </Grafico>
  )
}

export function Comparativo() {
  const { dados: d } = useApp()
  return (
    <Grafico
      titulo="Este mês × mês passado"
      tabela={{colunas: ['Dia', 'Mês anterior', 'Mês atual', 'Previsão'], linhas: d.comparativo.map(p => [p.dia, ...['anterior', 'atual', 'previsao'].map(c => p[c] == null ? '—' : kwh(p[c], 2))])}}
      texto="Consumo acumulado (kWh). A parte tracejada é previsão."
      rodape={
        <Legenda
          itens={[
            { nome: `Este mês (${d.mesNome})`, cor: 'var(--marca)' },
            { nome: `Mês passado (${d.mesAnteriorNome})`, cor: 'var(--suave)' },
          ]}
        />
      }
    >
      <LineChart data={d.comparativo} margin={{ top: 16, right: 8, left: 0, bottom: 0 }}>
        <XAxis dataKey="dia" interval={4} {...eixo} />
        <YAxis width={38} {...eixo} />
        <Tooltip {...dicaGrafico} formatter={(v) => kwh(v)} labelFormatter={(dia) => `Dia ${dia}`} />
        <Line dataKey="anterior" name="Mês passado" stroke="var(--suave)" strokeWidth={2.5} dot={false} />
        <Line dataKey="atual" name="Este mês" stroke="var(--marca)" strokeWidth={4} dot={false} />
        <Line dataKey="previsao" name="Previsão" stroke="var(--marca)" strokeWidth={3} strokeDasharray="6 6" dot={false} />
        <ReferenceLine x={d.diaHoje} stroke="var(--amarelo)" strokeWidth={2} label={{ value: 'hoje', position: 'top', fill: 'var(--texto)', fontSize: 13, fontWeight: 800 }} />
      </LineChart>
    </Grafico>
  )
}

export function MapaCalor() {
  const { dados: d } = useApp()
  const maior = Math.max(...d.mapaCalor.flat())
  const ordem = [1, 2, 3, 4, 5, 6, 0] // segunda a domingo
  return (
    <section className="cartao">
      <h2 className="text-xl font-black">Quando sua casa mais gasta</h2>
      <p className="font-semibold text-suave">Média por dia da semana e hora. Mais laranja = mais gasto.</p>
      <div aria-hidden="true" className="mt-3 grid grid-cols-[2.2rem_repeat(24,minmax(0,1fr))] gap-[2px] text-xs font-bold text-suave">
        {ordem.map((ds) => (
          <Fragment key={ds}>
            <span className="self-center">{DIAS_SEMANA[ds]}</span>
            {d.mapaCalor[ds].map((v, h) => (
              <span
                key={h}
                title={`${DIAS_SEMANA[ds]}, ${h}h: ${kwh(v, 2)}`}
                className="aspect-square rounded-[2px]"
                style={{ background: `color-mix(in oklab, var(--laranja) ${Math.round(Math.sqrt(v / maior) * 100)}%, var(--fundo-2))` }}
              />
            ))}
          </Fragment>
        ))}
        <span />
        {Array.from({ length: 24 }, (_, h) => (
          <span key={h} className="text-center text-[0.62rem] whitespace-nowrap">
            {h % 6 === 0 ? `${h}h` : ''}
          </span>
        ))}
      </div>
      <details className="mt-3">
        <summary className="cursor-pointer font-bold">Consultar valores por dia e hora</summary>
        <div tabIndex={0} role="region" aria-label="Tabela de consumo por dia e hora" className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Consumo médio em kWh por hora</caption>
            <thead><tr><th scope="col">Hora</th>{ordem.map(ds => <th key={ds} scope="col" className="px-2">{DIAS_SEMANA[ds]}</th>)}</tr></thead>
            <tbody>{Array.from({ length: 24 }, (_, h) => <tr key={h}><th scope="row">{h}h</th>{ordem.map(ds => <td key={ds} className="px-2">{num(d.mapaCalor[ds][h], 2)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </details>
      <p className="mt-3 flex items-start gap-1.5 font-semibold">
        <Clock size={18} aria-hidden="true" className="mt-1 shrink-0 text-suave" />
        <span>
          Horário de pico: <b>{d.pico.hora}h</b>, com {kwh(d.pico.kwh, 1)} nessa hora, em média.
        </span>
      </p>
    </section>
  )
}

export function Participacao() {
  const { dados: d } = useApp()
  const total = d.casa ? Math.max(d.kwhPrevisto, d.kwhEstimado) : d.kwhPrevisto
  const outros = total - d.principais.reduce((s, a) => s + a.kwhMes, 0)
  const partes = [...d.principais, { id: 'outros', nome: d.casa ? 'Outros aparelhos e saldo da fatura' : 'Outros aparelhos', cor: COR_OUTROS, kwhMes: outros }]
  return (
    <section className="cartao">
      <h2 className="text-xl font-black">Parte de cada aparelho na energia</h2>
      <p className="font-semibold text-suave">
        Energia {d.casa ? '' : 'prevista '}de {d.mesNome}: {brl0(d.conta.energia)}, sem as taxas{d.casa && ' (partes estimadas)'}
      </p>
      {d.casa && d.kwhEstimado > d.kwhPrevisto && <p className="mt-2 font-bold">A estimativa supera a fatura em {kwh(d.kwhEstimado - d.kwhPrevisto, 1)}. Os percentuais usam a fatura como base.</p>}
      {/* barra dividida: cada pedaço tem a largura da sua parte; os valores ficam na lista abaixo */}
      <div aria-hidden="true" className="mt-3 flex h-3 gap-0.5 overflow-hidden rounded-full">
        {partes.map((p) => (
          <span key={p.id} style={{ flex: p.kwhMes, background: p.cor }} />
        ))}
      </div>
      <ul className="mt-3 space-y-1.5 font-bold">
        {partes.map((p) => (
          <li key={p.id} className="flex items-center gap-2">
            <span className="size-3 shrink-0 rounded-full" style={{ background: p.cor }} />
            <span className="flex-1">{p.nome}</span>
            <span className="text-suave tabular-nums">{brl0(d.emReais(p.kwhMes))}</span>
            <span className="w-11 text-right tabular-nums">{pct(p.kwhMes / (d.casa ? d.kwhPrevisto : total))}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function CasasParecidas() {
  const { dados: d } = useApp()
  const maior = Math.max(d.kwhPrevisto, MEDIA_CASAS_PARECIDAS)
  const diferenca = d.kwhPrevisto / MEDIA_CASAS_PARECIDAS - 1
  const barras = [
    { nome: 'Sua casa', valor: d.kwhPrevisto, cor: 'var(--marca)' },
    { nome: 'Casas parecidas', valor: MEDIA_CASAS_PARECIDAS, cor: 'var(--suave)' },
  ]
  return (
    <section className="cartao">
      <h2 className="text-xl font-black">Você × casas parecidas</h2>
      <p className="font-semibold text-suave">Famílias de 4 pessoas com ar-condicionado (média de exemplo)</p>
      <div className="mt-3 space-y-3">
        {barras.map((b) => (
          <div key={b.nome}>
            <div className="flex justify-between font-bold">
              <span>{b.nome}</span>
              <span className="tabular-nums">{kwh(b.valor)}</span>
            </div>
            <div className="mt-1 h-4 overflow-hidden rounded-full bg-fundo-2">
              <div className="h-full rounded-full transition-[width] duration-700" style={{ width: pct(b.valor / maior), background: b.cor }} />
            </div>
          </div>
        ))}
      </div>
      <p className="mt-3 font-semibold">
        Sua casa gasta <b>{pct(Math.abs(diferenca))} {diferenca > 0 ? 'a mais' : 'a menos'}</b> que casas parecidas.
      </p>
    </section>
  )
}

export function Tabela({ abrir }) {
  const { dados: d } = useApp()
  return (
    <section className="cartao">
      <h2 className="text-xl font-black">Detalhe por aparelho</h2>
      <p className="font-semibold text-suave">Toque no nome para ver o gráfico por hora</p>
      {/* no celular, potência e uso/dia ficam escondidos (aparecem no detalhe de cada aparelho) */}
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-suave">
            <tr>
              <th className="py-2 pr-2">Aparelho</th>
              <th className="hidden px-2 text-right sm:table-cell">Potência</th>
              <th className="hidden px-2 text-right sm:table-cell">Uso/dia</th>
              <th className="hidden px-2 text-right sm:table-cell">kWh/mês</th>
              <th className="px-2 text-right">R$/mês</th>
              <th className="pl-2 text-right whitespace-nowrap">vs. {d.mesAnteriorNome.slice(0, 3)}</th>
            </tr>
          </thead>
          <tbody className="font-semibold tabular-nums">
            {d.porAparelho.map((ap) => (
              <tr key={ap.id} className="border-t border-borda">
                <td className="py-1 pr-2">
                  <button onClick={() => abrir(ap.id)} className="flex min-h-10 items-center gap-2 text-left font-extrabold underline decoration-borda underline-offset-4">
                    <span className="size-3 shrink-0 rounded-full" style={{ background: ap.cor }} />
                    {ap.nome}
                  </button>
                </td>
                <td className="hidden px-2 text-right sm:table-cell">{num(ap.potenciaW)} W</td>
                <td className="hidden px-2 text-right sm:table-cell">{num(ap.horasDia, 1)} h</td>
                <td className="hidden px-2 text-right sm:table-cell">{num(ap.kwhMes)}</td>
                <td className="px-2 text-right whitespace-nowrap">{brl0(ap.reais)}</td>
                <td className="pl-2 text-right font-extrabold whitespace-nowrap" style={{ color: iconeDaCor(ap.variacao > 0 ? 'var(--laranja)' : 'var(--ciano)') }}>
                  {ap.variacao > 0 ? '▲' : '▼'} {pct(Math.abs(ap.variacao))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

// ---------- Atalhos (nos dois modos) ----------
// Os dois destaques do app ficam grandes, logo abaixo da previsão
function Atalhos() {
  const { ir, sensor, modoDados, inicioAoVivo, vincularPainel } = useApp()
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Atalho Desenho={House} titulo={inicioAoVivo ? 'Controle da casa' : 'Conectar controle da casa'} texto={inicioAoVivo ? 'Novo QR ou outro celular' : 'Ligue os aparelhos pelo celular'} aoTocar={() => ir('casa-demo')} />
      <Atalho Desenho={Radar} titulo={sensor ? 'Sensor conectado' : 'Como conectar o sensor?'} texto={sensor ? 'Simulação ativa' : 'Materiais e passo a passo'} aoTocar={() => ir('sensor')} />
      <Atalho Desenho={House} titulo={modoDados === 'casa' ? 'Editar minha casa' : 'Usar os dados da minha casa'} texto="Digite sua conta e seus aparelhos" aoTocar={() => ir('casa')} />
      <Atalho Desenho={Scale} titulo="Escolher seu fornecedor" texto="Compare preços e condições simulados" aoTocar={() => ir('comparador')} />
      {inicioAoVivo && <button className="botao bg-fundo-2 sm:col-span-2" onClick={() => vincularPainel('')}>Voltar à fatura anterior</button>}
    </div>
  )
}
