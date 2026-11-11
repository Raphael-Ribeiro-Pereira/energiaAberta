import { Lock, TriangleAlert } from 'lucide-react'
import { useApp } from '../estado.jsx'
import { brl, brl0, kwh } from '../lib/formato'
import dados from '../data/ofertas.json'
import Tela from '../components/Tela.jsx'
import Icone from '../components/Icone.jsx'
import { iconeDaCor } from '../components/LinhaAparelho.jsx'

// Fase 2: comparador de fornecedores. Ofertas FICTÍCIAS: o mercado residencial ainda não abriu.
export default function Comparador() {
  const { dados: d, ir } = useApp()
  const consumo = d.kwhPrevisto
  const hoje = consumo * dados.hojeKwh
  const ofertas = dados.ofertas.map((o) => ({ ...o, mensal: consumo * o.precoKwh, economia: hoje - consumo * o.precoKwh }))
  const maisBarata = ofertas.reduce((a, b) => (b.mensal < a.mensal ? b : a))

  return (
    <Tela titulo="Comparar fornecedores" subtitulo="Fase 2 do Energia Aberta" voltar="mais">
      <section className="relative overflow-hidden rounded-[1.75rem] p-5 text-white shadow-xl" style={{ background: 'linear-gradient(140deg, var(--heroi-1), var(--heroi-2))' }}>
        <Lock aria-hidden="true" size={110} className="absolute -right-4 -bottom-5 opacity-15" />
        <p className="text-sm font-black tracking-wide text-amarelo uppercase">Em breve</p>
        <h2 className="mt-1 text-2xl leading-tight font-black">Disponível quando o mercado residencial abrir</h2>
        <p className="relative mt-2 font-semibold text-white/85">
          Hoje, quem mora em casa só pode comprar energia da distribuidora da sua região. A abertura para residências está prevista para novembro de 2028.
        </p>
      </section>

      <section className="cartao mt-4 grid grid-cols-2 gap-3">
        <div>
          <p className="text-sm font-bold text-suave">Seu consumo previsto</p>
          <p className="text-2xl font-black">{kwh(consumo)}</p>
          <p className="text-sm font-semibold text-suave">por mês (do seu painel)</p>
        </div>
        <div>
          <p className="text-sm font-bold text-suave">Hoje, na distribuidora</p>
          <p className="text-2xl font-black">{brl0(hoje)}</p>
          <p className="text-sm font-semibold text-suave">{brl(dados.hojeKwh)} por kWh (exemplo)</p>
        </div>
      </section>

      <h2 className="mt-6 mb-3 text-xl font-black">3 ofertas de exemplo</h2>
      <ul className="space-y-5">
        {ofertas.map((o) => (
          <li key={o.id} className={`cartao relative ${o.id === maisBarata.id ? 'border-[3px] border-ciano' : ''}`}>
            {o.id === maisBarata.id && (
              <span className="absolute -top-3.5 left-4 rounded-full bg-ciano px-3 py-0.5 text-sm font-black text-sobre-marca">Mais barata neste exemplo</span>
            )}
            <div className="flex items-center gap-3">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-fundo-2">
                <Icone nome={o.icone} size={26} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-lg leading-tight font-black">{o.nome}</p>
                <p className="text-sm font-bold text-suave">{o.origem}</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-black tabular-nums">{brl0(o.mensal)}</p>
                <p className="text-xs font-bold text-suave">por mês</p>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center text-sm font-extrabold">
              <span className="rounded-xl bg-fundo-2 p-2">
                {brl(o.precoKwh)}
                <span className="block font-semibold text-suave">por kWh</span>
              </span>
              <span className="rounded-xl bg-fundo-2 p-2">
                {o.fidelidadeMeses ? `${o.fidelidadeMeses} meses` : 'Nenhuma'}
                <span className="block font-semibold text-suave">fidelidade</span>
              </span>
              <span className="rounded-xl bg-fundo-2 p-2">
                {o.multaSaida ? 'Tem' : 'Não tem'}
                <span className="block font-semibold text-suave">multa p/ sair</span>
              </span>
            </div>
            <p className="mt-3 font-extrabold" style={{ color: iconeDaCor('var(--ciano)') }}>
              Economia estimada: {brl0(o.economia)} por mês <span className="font-semibold text-suave">(exemplo, não garantida)</span>
            </p>
          </li>
        ))}
      </ul>

      <section className="cartao mt-5 flex items-start gap-3 border-2 border-laranja bg-laranja/10">
        <TriangleAlert size={28} aria-hidden="true" className="shrink-0" style={{ color: iconeDaCor('var(--laranja)') }} />
        <div>
          <h2 className="text-lg font-black">E se eu quiser voltar para a distribuidora?</h2>
          <p className="font-semibold">
            Regra de retorno ao mercado regulado: <b>a confirmar</b>. Antes de trocar, será importante saber se dá para voltar, em quanto tempo e com qual custo.
          </p>
        </div>
      </section>

      <section className="cartao mt-4">
        <h2 className="text-xl font-black">O que olhar além do preço</h2>
        <ul className="mt-2 space-y-1.5 font-semibold">
          <li>⏳ Fidelidade: quanto tempo você fica preso ao contrato</li>
          <li>💸 Multa: quanto custa sair antes do prazo</li>
          <li>🌱 Origem: se a energia é solar, eólica ou mistura da rede</li>
          <li>📈 Reajuste: como o preço muda com o tempo</li>
          <li>📞 Atendimento: como resolver problemas</li>
        </ul>
      </section>

      <button onClick={() => ir('interesse')} className="botao mt-5 w-full bg-marca text-lg text-sobre-marca">
        Quero ser avisado quando abrir
      </button>
      <p className="mt-3 text-sm font-semibold text-suave">Fornecedores e preços fictícios, só para mostrar a ideia.</p>
    </Tela>
  )
}
