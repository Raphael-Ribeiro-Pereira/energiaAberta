import { Fragment, useState } from 'react'
import {
  Area, AreaChart, Bar, BarChart, Cell, LabelList, Line, LineChart, Pie, PieChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { ChevronRight, CircleCheckBig, Flame, Radar, Route, Scale, Sun, TrendingDown, TrendingUp, TriangleAlert } from 'lucide-react'
import { useApp } from '../estado.jsx'
import { MEDIA_CASAS_PARECIDAS, TARIFA } from '../lib/simulador'
import { brl, brl0, DIAS_SEMANA, kwh, num, pct } from '../lib/formato'
import { dicaGrafico, eixo } from '../lib/graficos'
import Tela from '../components/Tela.jsx'
import Faisca from '../components/Faisca.jsx'
import NumeroAnimado from '../components/NumeroAnimado.jsx'
import Segmentos from '../components/Segmentos.jsx'
import LinhaAparelho, { fundoDaCor, iconeDaCor } from '../components/LinhaAparelho.jsx'
import Folha from '../components/Folha.jsx'
import DetalheAparelho from '../components/DetalheAparelho.jsx'
import { RAIO } from '../components/Logo.jsx'

const saudacao = (hora) => (hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite')

// Tela inicial (painel). Tem dois jeitos: Simples (o essencial) e Completo (gráficos e análises).
export default function Inicio() {
  const { dados: d, modo, setModo, calor } = useApp()
  const [abertoId, setAbertoId] = useState(null)
  const aberto = d.porAparelho.find((a) => a.id === abertoId)

  return (
    <Tela>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-black">{saudacao(new Date().getHours())}! 👋</h1>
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
      <div className="space-y-4">
        <Destaque />
        {calor && <AvisoCalor />}
        <Situacao />
        {modo === 'completo' ? <PainelCompleto abrir={setAbertoId} /> : <PainelSimples abrir={setAbertoId} />}
        <Atalhos />
      </div>
      <Folha aberta={!!aberto} aoFechar={() => setAbertoId(null)} titulo={aberto?.nomeCompleto ?? aberto?.nome}>
        {aberto && <DetalheAparelho ap={aberto} />}
      </Folha>
    </Tela>
  )
}

// Cartão grande do topo: quanto a conta deve dar (padrão "saldo em destaque" de apps de banco)
function Destaque() {
  const { dados: d, modo, calor } = useApp()
  const subiu = d.variacao > 0
  return (
    <section className="relative overflow-hidden rounded-[1.75rem] p-5 text-white shadow-xl" style={{ background: 'linear-gradient(140deg, var(--heroi-1), var(--heroi-2))' }}>
      {/* linhas de energia correndo no fundo */}
      <svg aria-hidden="true" viewBox="0 0 400 80" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-20 w-full opacity-60">
        <path d="M0 50 C 60 10, 110 80, 170 45 S 290 15, 400 50" fill="none" stroke="var(--amarelo)" strokeWidth="3" strokeDasharray="2 12" strokeLinecap="round" className="traco-fluindo" />
        <path d="M0 64 C 70 34, 130 92, 200 60 S 320 32, 400 64" fill="none" stroke="#8CCBDD" strokeWidth="2.5" strokeDasharray="1 13" strokeLinecap="round" className="traco-fluindo [animation-duration:2.3s]" />
      </svg>
      {/* raio grande, brilhando */}
      <svg aria-hidden="true" viewBox="0 0 64 64" className="raio-brilho pointer-events-none absolute -top-3 -right-6 size-40 opacity-25">
        <path d={RAIO} fill="var(--amarelo)" />
      </svg>
      {calor && <Sun aria-hidden="true" className="absolute top-4 right-4 animate-girar text-amarelo [animation-duration:6s]" size={42} />}

      <p className="relative text-lg font-bold text-white/85">{modo === 'simples' ? `Sua conta de ${d.mesNome} deve ficar em` : `Previsão da conta de ${d.mesNome}`}</p>
      <p className="relative mt-1 text-6xl font-black tracking-tight">
        <NumeroAnimado valor={d.reaisPrevisto} formatar={brl0} />
      </p>
      <p className={`relative mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-extrabold ${subiu ? 'bg-laranja text-sobre-marca' : 'bg-white/20'}`}>
        {subiu ? <TrendingUp size={20} aria-hidden="true" /> : <TrendingDown size={20} aria-hidden="true" />}
        {pct(Math.abs(d.variacao))} {subiu ? 'a mais' : 'a menos'} que em {d.mesAnteriorNome}
      </p>
      <div className="relative mt-5">
        <div className="flex justify-between text-sm font-bold text-white/85">
          <span>Até agora: {brl0(d.reaisAteHoje)}</span>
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
          <span className="rounded-xl bg-white/10 p-2">⚡ {kwh(d.kwhPrevisto)} previstos</span>
          <span className="rounded-xl bg-white/10 p-2">📅 {kwh(d.mediaDiaria, 1)} por dia</span>
        </div>
      )}
    </section>
  )
}

function AvisoCalor() {
  const { dados: d, dadosSemCalor } = useApp()
  return (
    <section className="cartao flex items-center gap-3 border-2 border-laranja bg-laranja/10">
      <Faisca humor="calor" tamanho={46} />
      <p className="font-semibold">
        <b>Tá calor, hein? 🥵</b> Com o ar-condicionado trabalhando dobrado, a previsão subiu <b>{brl0(d.reaisPrevisto - dadosSemCalor.reaisPrevisto)}</b>.{' '}
        <span className="text-suave">(dia de calor simulado)</span>
      </p>
    </section>
  )
}

// "Semáforo" da conta: cor + ícone + frase (nunca só a cor)
const SITUACOES = {
  bom: { humor: 'feliz', cor: 'var(--ciano)', Icone: CircleCheckBig, titulo: 'Tudo sob controle!' },
  atencao: { humor: 'surpreso', cor: 'var(--amarelo)', Icone: TriangleAlert, titulo: 'Atenção: a conta está subindo' },
  alto: { humor: 'calor', cor: 'var(--laranja)', Icone: Flame, titulo: 'Eita! Conta bem mais alta' },
}
function Situacao() {
  const { dados: d } = useApp()
  const s = SITUACOES[d.status]
  const [primeiro, segundo] = d.porAparelho
  const frase = {
    bom: `Você está gastando menos que em ${d.mesAnteriorNome}. Continue assim!`,
    atencao: `Quem mais pesa: ${primeiro.nome.toLowerCase()} e ${segundo.nome.toLowerCase()}.`,
    alto: `Pode vir ${brl0(d.reaisPrevisto - d.reaisMesAnterior)} a mais que em ${d.mesAnteriorNome}. Bora ver o que dá pra cortar?`,
  }[d.status]
  return (
    <section className="cartao flex items-center gap-3 border-l-8" style={{ borderLeftColor: s.cor, background: `color-mix(in srgb, ${s.cor} 9%, var(--cartao))` }}>
      <Faisca humor={s.humor} tamanho={48} />
      <div>
        <p className="flex items-center gap-1.5 text-lg font-black">
          <s.Icone size={22} aria-hidden="true" style={{ color: iconeDaCor(s.cor) }} /> {s.titulo}
        </p>
        <p className="font-semibold text-suave">{frase}</p>
      </div>
    </section>
  )
}

// ---------- Modo simples ----------
function PainelSimples({ abrir }) {
  const { dados: d, ir } = useApp()
  const chuveiro = d.porAparelho.find((a) => a.id === 'chuveiro')
  const economia = (chuveiro.potenciaW / 1000) * (5 / 60) * 30 * TARIFA // 5 min a menos por dia, por 30 dias
  return (
    <>
      <section className="cartao">
        <h2 className="text-xl font-black">Quem mais pesa na conta</h2>
        <ul className="mt-2 space-y-1">
          {d.porAparelho.slice(0, 3).map((ap) => (
            <li key={ap.id}>
              <LinhaAparelho ap={ap} aoTocar={() => abrir(ap.id)} />
            </li>
          ))}
        </ul>
        <button onClick={() => ir('aparelhos')} className="botao mt-2 w-full bg-fundo-2 text-marca">
          Ver todos os aparelhos <ChevronRight size={20} aria-hidden="true" />
        </button>
      </section>
      <Semana />
      <section className="cartao flex items-center gap-3 border-2 border-amarelo/70">
        <Faisca tamanho={50} />
        <p className="font-semibold">
          <b>Dica do Faísca:</b> 5 minutos a menos de chuveiro por dia economizam uns <b>{brl0(economia)} por mês</b>. Dá um lanche no fim do mês! 🍔
        </p>
      </section>
    </>
  )
}

function Semana() {
  const { dados: d } = useApp()
  const dias = d.semana.map((dia, i) => ({ nome: i === 6 ? 'hoje' : DIAS_SEMANA[dia.data.getDay()], reais: dia.total * TARIFA, hoje: i === 6 }))
  return (
    <section className="cartao">
      <h2 className="text-xl font-black">Últimos 7 dias</h2>
      <p className="font-semibold text-suave">Quanto sua casa gastou em cada dia</p>
      <div className="mt-2 h-52">
        <ResponsiveContainer>
          <BarChart data={dias} margin={{ top: 28, right: 0, left: 0, bottom: 0 }}>
            <XAxis dataKey="nome" {...eixo} />
            <Bar dataKey="reais" radius={[10, 10, 4, 4]}>
              {dias.map((x) => (
                <Cell key={x.nome} fill={x.hoje ? 'var(--amarelo)' : 'var(--marca)'} />
              ))}
              {/* espaço "inquebrável" para o "R$ 9" não quebrar em duas linhas */}
              <LabelList dataKey="reais" position="top" formatter={(v) => brl0(v).replace(' ', ' ')} fill="var(--texto)" fontSize={13} fontWeight={800} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}

// ---------- Modo completo ----------
function PainelCompleto({ abrir }) {
  const { dados: d } = useApp()
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <Indicador titulo="Consumo previsto" valor={kwh(d.kwhPrevisto)} detalhe={`${kwh(d.kwhAteHoje)} até hoje`} />
        <Indicador titulo="Média por dia" valor={kwh(d.mediaDiaria, 1)} detalhe={`${brl(d.mediaDiaria * TARIFA)} por dia`} />
        <Indicador titulo="Horário de pico" valor={`${d.pico.hora}h`} detalhe={`${kwh(d.pico.kwh, 1)} nessa hora`} />
        <Indicador titulo="Consumo fantasma" valor={brl0(d.fantasmaReais)} detalhe={`por mês · ${num(d.fantasmaW)} W sempre ligados`} />
      </div>
      <PorAparelho30Dias />
      <Comparativo />
      <MapaCalor />
      <Participacao />
      <CasasParecidas />
      <Tabela abrir={abrir} />
    </>
  )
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

function Grafico({ titulo, texto, altura = 'h-60', children, rodape }) {
  return (
    <section className="cartao">
      <h2 className="text-xl font-black">{titulo}</h2>
      {texto && <p className="font-semibold text-suave">{texto}</p>}
      <div className={`mt-3 ${altura}`}>
        <ResponsiveContainer>{children}</ResponsiveContainer>
      </div>
      {rodape}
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

function PorAparelho30Dias() {
  const { dados: d } = useApp()
  const top = d.porAparelho.slice(0, 4)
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
      texto="Últimos 30 dias, em kWh por dia"
      rodape={<Legenda itens={[...top.map((ap) => ({ nome: ap.nome, cor: ap.cor })), { nome: 'Outros', cor: 'var(--suave)' }]} />}
    >
      <AreaChart data={serie} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
        <XAxis dataKey="dia" interval={6} {...eixo} />
        <YAxis width={30} {...eixo} />
        <Tooltip {...dicaGrafico} formatter={(v) => kwh(v, 1)} />
        {top.map((ap) => (
          <Area key={ap.id} dataKey={ap.id} name={ap.nome} stackId="1" type="monotone" stroke={ap.cor} fill={ap.cor} fillOpacity={0.6} />
        ))}
        <Area dataKey="outros" name="Outros" stackId="1" type="monotone" stroke="var(--suave)" fill="var(--suave)" fillOpacity={0.35} />
      </AreaChart>
    </Grafico>
  )
}

function Comparativo() {
  const { dados: d } = useApp()
  return (
    <Grafico
      titulo="Este mês × mês passado"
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

function MapaCalor() {
  const { dados: d } = useApp()
  const maior = Math.max(...d.mapaCalor.flat())
  const ordem = [1, 2, 3, 4, 5, 6, 0] // segunda a domingo
  return (
    <section className="cartao">
      <h2 className="text-xl font-black">Quando sua casa mais gasta</h2>
      <p className="font-semibold text-suave">Média por dia da semana e hora. Mais laranja = mais gasto.</p>
      <div className="mt-3 grid grid-cols-[2.2rem_repeat(24,minmax(0,1fr))] gap-[2px] text-xs font-bold text-suave">
        {ordem.map((ds) => (
          <Fragment key={ds}>
            <span className="self-center">{DIAS_SEMANA[ds]}</span>
            {d.mapaCalor[ds].map((v, h) => (
              <span
                key={h}
                title={`${DIAS_SEMANA[ds]}, ${h}h: ${kwh(v, 2)}`}
                className="aspect-square rounded-[3px]"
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
      <p className="mt-3 font-semibold">
        ⏰ Horário de pico: <b>{d.pico.hora}h</b>, com {kwh(d.pico.kwh, 1)} nessa hora, em média.
      </p>
    </section>
  )
}

function Participacao() {
  const { dados: d } = useApp()
  const top = d.porAparelho.slice(0, 5)
  const outros = d.porAparelho.slice(5)
  const fatias = [...top, { id: 'outros', nome: 'Outros', cor: 'var(--suave)', kwhMes: outros.reduce((s, a) => s + a.kwhMes, 0) }]
  return (
    <section className="cartao">
      <h2 className="text-xl font-black">Pedaço de cada um na conta</h2>
      <div className="mt-2 grid items-center gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="relative mx-auto h-48 w-full max-w-60">
          <ResponsiveContainer>
            <PieChart>
              <Pie data={fatias} dataKey="kwhMes" nameKey="nome" innerRadius="58%" outerRadius="95%" paddingAngle={2} stroke="none">
                {fatias.map((f) => (
                  <Cell key={f.id} fill={f.cor} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 grid place-items-center text-center leading-tight">
            <span>
              <span className="block text-xl font-black">{brl0(d.reaisPrevisto)}</span>
              <span className="text-xs font-bold text-suave">no mês</span>
            </span>
          </div>
        </div>
        <ul className="space-y-1.5 font-bold">
          {fatias.map((f) => (
            <li key={f.id} className="flex items-center gap-2">
              <span className="size-3 shrink-0 rounded-full" style={{ background: f.cor }} />
              <span className="flex-1">{f.nome}</span>
              <span className="tabular-nums">{pct(f.kwhMes / d.kwhPrevisto)}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function CasasParecidas() {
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

function Tabela({ abrir }) {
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
function Atalhos() {
  const { ir, sensor } = useApp()
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <Atalho Icone={Route} cor="var(--ciano)" titulo="De onde vem sua energia?" texto="Siga o caminho até sua casa" aoTocar={() => ir('caminho')} />
        <Atalho
          Icone={Radar}
          cor="var(--amarelo)"
          titulo={sensor ? 'Sensor conectado' : 'Conectar sensor'}
          texto={sensor ? 'Simulação ativa ✓' : 'Veja como instalar'}
          aoTocar={() => ir('sensor')}
        />
      </div>
      <button onClick={() => ir('comparador')} className="cartao flex w-full items-center gap-3 text-left">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-marca text-sobre-marca">
          <Scale size={26} aria-hidden="true" />
        </span>
        <span className="flex-1">
          <span className="block text-sm font-black tracking-wide uppercase" style={{ color: iconeDaCor('var(--laranja)') }}>
            Em breve
          </span>
          <span className="block text-lg leading-tight font-extrabold">Escolher seu fornecedor de energia</span>
        </span>
        <ChevronRight className="text-suave" aria-hidden="true" />
      </button>
    </>
  )
}

function Atalho({ Icone, cor, titulo, texto, aoTocar }) {
  return (
    <button onClick={aoTocar} className="cartao flex flex-col items-start gap-2 text-left">
      <span className="grid size-12 place-items-center rounded-2xl" style={{ background: fundoDaCor(cor), color: iconeDaCor(cor) }}>
        <Icone size={26} aria-hidden="true" />
      </span>
      <span className="text-lg leading-tight font-extrabold">{titulo}</span>
      <span className="text-sm font-semibold text-suave">{texto}</span>
    </button>
  )
}
