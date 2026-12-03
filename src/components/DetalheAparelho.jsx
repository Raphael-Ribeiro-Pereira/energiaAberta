import { Bar, BarChart, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Banknote, Clock } from 'lucide-react'
import { useApp } from '../estado.jsx'
import { perfilHora } from '../lib/simulador'
import { brl, brl0, capitalizar, faixasHorarias, kwh, num, pct } from '../lib/formato'
import { dicaGrafico, eixo } from '../lib/graficos'
import Icone from './Icone.jsx'
import Etiqueta from './Etiqueta.jsx'
import ValoresGrafico from './ValoresGrafico.jsx'
import Dica from './Dica.jsx'
import { fundoDaCor, iconeDaCor } from './LinhaAparelho.jsx'

// Conteúdo do painel de detalhe de um aparelho (abre ao tocar na lista)
export default function DetalheAparelho({ ap }) {
  const { modo, dados: d } = useApp()
  if (d.casa)
    return (
      <div className="space-y-3">
        <p className="text-4xl font-black tabular-nums">
          {brl0(ap.reais)}
          <span className="text-lg font-bold text-suave"> por mês</span>
        </p>
        <Etiqueta tipo={ap.origem} texto={ap.origem === 'projetado' ? 'projeção a partir de leitura' : undefined} />
        <div className="grid grid-cols-2 gap-2">
          <Dado nome="Consumo no mês" valor={kwh(ap.kwhMes, 1)} />
          <Dado nome="Parte da energia" valor={pct(ap.parte)} />
          <Dado nome="Potência" valor={`${ap.potencia} W`} />
          <Dado nome="Uso informado" valor={`${ap.horas} h por dia`} />
        </div>
      </div>
    )

  const porHora = perfilHora(ap).map((fracao, h) => ({ hora: `${h}h`, reais: d.emReais(fracao * ap.kwhDiaMedio) }))
  const custoUso = d.emReais((ap.potenciaW / 1000) * ap.uso.horas)
  const quando = ap.horarios === 'sempre' ? 'Fica ligado o dia todo' : `Mais usado ${faixasHorarias(ap.horarios)}`

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <span
          className="vivo grid size-16 shrink-0 place-items-center rounded-2xl"
          style={{ background: fundoDaCor(ap.cor), color: iconeDaCor(ap.cor), '--vezes': ap.ligado ? 'infinite' : undefined }}
        >
          <Icone nome={ap.icone} size={34} />
        </span>
        <div>
          <p className="text-4xl font-black tabular-nums">
            {brl0(ap.reais)}
            <span className="text-lg font-bold text-suave"> por mês</span>
          </p>
          <p className="font-semibold text-suave">{pct(ap.parte)} da sua energia</p>
        </div>
      </div>

      <p className="flex items-start gap-2 rounded-2xl bg-fundo-2 p-3 font-semibold">
        <Clock size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-suave" /> {quando}.
      </p>
      <p className="flex items-start gap-2 rounded-2xl bg-fundo-2 p-3 font-semibold">
        <Banknote size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-suave" />
        <span>
          {capitalizar(ap.uso.nome)} custa cerca de <b>{brl(custoUso)}</b> <span className="text-suave">(tarifa de exemplo)</span>.
        </span>
      </p>

      <div>
        <h3 className="text-lg font-extrabold">Gasto por hora em um dia típico da simulação</h3>
        <div className="mt-1 h-44">
          <ResponsiveContainer>
            <BarChart data={porHora} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
              <XAxis dataKey="hora" interval={5} {...eixo} />
              <Tooltip {...dicaGrafico} cursor={{ fill: 'var(--fundo-2)' }} formatter={(v) => [brl(v), 'Gasto nessa hora']} />
              <Bar dataKey="reais" fill={ap.cor} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <ValoresGrafico titulo="Gasto por hora" colunas={['Hora', 'Energia (R$)']} linhas={porHora.map(p => [p.hora, brl(p.reais)])}/>
      </div>

      {modo === 'completo' && (
        <>
          <div className="grid grid-cols-2 gap-2">
            <Dado nome="Potência" valor={`${num(ap.potenciaW)} W`} />
            <Dado nome="Uso médio" valor={`${num(ap.horasDia, 1)} h por dia`} />
            <Dado nome="Consumo no mês" valor={kwh(ap.kwhMes)} />
            <Dado nome="vs. mês anterior" valor={`${ap.variacao > 0 ? '▲' : '▼'} ${pct(Math.abs(ap.variacao))}`} />
          </div>
          <div>
            <h3 className="text-lg font-extrabold">Últimos 30 dias (kWh por dia)</h3>
            <div className="mt-1 h-40">
              <ResponsiveContainer>
                <LineChart data={ap.serie} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <XAxis dataKey="dia" interval={6} {...eixo} />
                  <YAxis width={34} {...eixo} />
                  <Tooltip {...dicaGrafico} formatter={(v) => [kwh(v, 1), 'Consumo']} />
                  <Line dataKey="kwh" type="monotone" stroke={ap.cor} strokeWidth={3} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <ValoresGrafico titulo="Consumo diário do aparelho" colunas={['Dia', 'Consumo']} linhas={ap.serie.map(p => [p.dia, kwh(p.kwh, 2)])}/>
          </div>
        </>
      )}

      <Dica>{ap.dica}</Dica>
    </div>
  )
}

function Dado({ nome, valor }) {
  return (
    <div className="rounded-2xl bg-fundo-2 p-3">
      <p className="text-sm font-bold text-suave">{nome}</p>
      <p className="text-xl font-black tabular-nums">{valor}</p>
    </div>
  )
}
