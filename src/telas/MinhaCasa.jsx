import { useState } from 'react'
import { Download, Plus, Trash2, Upload } from 'lucide-react'
import { useApp } from '../estado.jsx'
import { ATALHOS, CASA_VAZIA, COMODOS, classificarLeituras, conferirCasa, erroDoAparelho, kwhEstimado, leituraValida, numero, resultado } from '../lib/casa'
import { brl, kwh, num } from '../lib/formato'
import { calcularConta } from '../lib/conta'
import Tela from '../components/Tela.jsx'
import Folha from '../components/Folha.jsx'
import Icone from '../components/Icone.jsx'
import Etiqueta from '../components/Etiqueta.jsx'

const PASSOS = [
  { id: '1', nome: '1. Conta' },
  { id: '2', nome: '2. Aparelhos' },
  { id: '3', nome: '3. Leituras' },
  { id: 'resultado', nome: 'Resultado' },
]

// Simulador com os dados reais de uma casa: conta, aparelhos e leituras. Tudo fica neste aparelho.
export default function MinhaCasa() {
  const { casa, setCasa, casaSalva, conflito, aplicadaSalva, casaAplicada, rascunhoAlterado, limparCasaAplicada, usuario, modoDados, setModoDados, ir, sub } = useApp()
  const passo = PASSOS.some((p) => p.id === sub) ? sub : '1'
  const c = casa ?? CASA_VAZIA
  const r = resultado(c)
  const [tentou, setTentou] = useState(false)
  const [recado, setRecado] = useState('')

  const mudar = (parte) => setCasa({ ...c, ...parte })

  function exportar(dados, nome) {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ app: 'energia-aberta', versao: 1, casa: dados }, null, 2)], { type: 'application/json' }))
    Object.assign(document.createElement('a'), { href: url, download: nome }).click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  async function importar(evento) {
    const campo = evento.target
    const arquivo = campo.files[0]
    if (!arquivo) return
    if (arquivo.size > 2_000_000) { campo.value = ''; return setRecado('O limite de importação é 2 MB.') }
    let nova = null
    try {
      nova = conferirCasa(JSON.parse(await arquivo.text()).casa)
    } catch {
      // arquivo que não é JSON: cai na mensagem abaixo
    }
    campo.value = '' // permite escolher o mesmo arquivo de novo
    if (!nova) return setRecado('Não deu para ler esse arquivo. Use o formato exportado, com até 200 aparelhos e 1.000 leituras vinculadas.')
    const resumo = `${nova.aparelhos.length} aparelhos e ${nova.leituras.length} leituras`
    const excluidas = classificarLeituras(nova).filter(Boolean).length
    if (!confirm(`Importar ${resumo} como rascunho? ${excluidas ? excluidas + ' leituras ficarão fora da projeção. ' : ''}${casa ? 'O rascunho atual será substituído.' : ''}`)) return
    setCasa(nova)
    setRecado('Rascunho importado com ' + resumo + '.')
  }

  function apagar() {
    if (!confirm('Apagar os dados da sua casa deste aparelho? Não dá para desfazer.')) return
    setCasa(null)
    limparCasaAplicada()
    setModoDados('demo')
    setRecado('Dados apagados.')
  }

  return (
    <Tela titulo="Minha casa" subtitulo="Simulador com os dados da sua casa. Estimativa, não é a fatura oficial." voltar="mais">
      <p className="mb-4 font-semibold text-suave">{usuario.local || usuario.email ? 'O rascunho fica no perfil local. Aplique as alterações para atualizar o painel.' : 'No modo visitante, o rascunho desta casa dura até sair ou recarregar. Use Exportar para guardar os dados.'}</p>
      {!aplicadaSalva && casaAplicada && <div className="mb-3"><p role="alert">A versão aplicada está apenas na memória desta aba.</p><button className="botao bg-fundo-2" onClick={() => exportar(casaAplicada, 'casa-aplicada.json')}>Exportar versão aplicada</button></div>}
      {rascunhoAlterado && <p className="mb-3 font-bold">Este rascunho tem mudanças por aplicar. O painel ainda mostra a versão anterior.</p>}
      {!casaSalva && (
        <p role="alert" className="mb-4 rounded-2xl border-2 border-laranja p-3 font-bold">
          {conflito ? 'Outra aba alterou a casa. Exporte este rascunho e recarregue para abrir a versão salva.' : 'Este navegador não deixou salvar. Exporte seus dados antes de fechar a página.'}
        </p>
      )}
      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Passos">
        {PASSOS.map((p) => (
          <button
            key={p.id}
            onClick={() => ir(`casa/${p.id}`, true)}
            aria-current={passo === p.id ? 'step' : undefined}
            className={`botao min-h-11 px-2 ${passo === p.id ? 'bg-marca text-sobre-marca' : 'bg-fundo-2'}`}
          >
            {p.nome}
          </button>
        ))}
      </div>

      {passo === '1' && <PassoConta c={c} r={r} mudar={mudar} tentou={tentou} />}
      {passo === '2' && <PassoAparelhos c={c} mudar={mudar} />}
      {passo === '3' && <PassoLeituras c={c} mudar={mudar} />}
      {passo === 'resultado' && <Resultado r={r} />}

      {passo !== 'resultado' && (
        <button onClick={() => { if (passo === "1" && !r.consistente) { setTentou(true); return }; ir(`casa/${PASSOS[PASSOS.findIndex((p) => p.id === passo) + 1].id}`, true) }} className="botao mt-4 w-full bg-marca text-lg text-sobre-marca">
          {passo === '3' ? 'Ver resultado' : 'Próximo passo'}
        </button>
      )}

      <section className="cartao mt-5 space-y-3">
        <h2 className="text-xl font-black">Usar no app</h2>
        {modoDados === 'casa' && (
          <button onClick={() => setModoDados('demo')} className="botao w-full bg-fundo-2">
            Voltar para a demonstração
          </button>
        )}
        {(
          <>
            <button
              onClick={() => {
                setModoDados('casa')
                ir('inicio')
              }}
              disabled={!r.pronta || conflito}
              className="botao w-full bg-marca text-sobre-marca disabled:opacity-40"
            >
              Aplicar dados ao painel
            </button>
            {!r.pronta && <p className="font-semibold text-suave">{!r.consistente ? 'Complete e confira os valores da conta no passo 1.' : r.invalidos.length ? 'Corrija ou retire os aparelhos com dados incompletos no passo 2.' : !Number.isFinite(r.espera) ? 'Confira o consumo em espera no passo 2.' : 'Cadastre pelo menos um aparelho com consumo no passo 2.'}</p>}
          </>
        )}
        <div className="grid gap-2 sm:grid-cols-2">
          <button onClick={() => exportar(c, 'minha-casa.json')} disabled={!casa} className="botao bg-fundo-2 disabled:opacity-40">
            <Download size={20} aria-hidden="true" /> Exportar meus dados
          </button>
          <label className="botao cursor-pointer bg-fundo-2 focus-within:outline-2">
            <Upload size={20} aria-hidden="true" /> Importar
            <input type="file" accept=".json,application/json" onChange={importar} className="sr-only" />
          </label>
        </div>
        <button onClick={apagar} disabled={!casa} className="botao w-full border-2 border-laranja disabled:opacity-40">
          <Trash2 size={20} aria-hidden="true" /> Apagar meus dados
        </button>
        <p role="status" className="font-bold">
          {recado}
        </p>
      </section>
    </Tela>
  )
}

const classeCampo = 'mt-1 min-h-12 w-full min-w-0 rounded-2xl border-2 border-borda bg-fundo-2 px-3 text-lg font-bold'

function Campo({ id, rotulo, erro, dica, valor, aoMudar, tipo = 'text', etiqueta }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="flex flex-wrap items-center gap-2 font-extrabold">
        {rotulo} {etiqueta && <Etiqueta tipo={etiqueta} />}
      </label>
      <input
        id={id}
        type={tipo}
        inputMode={tipo === 'text' ? 'decimal' : undefined}
        value={valor}
        maxLength={80}
        onChange={(e) => aoMudar(e.target.value)}
        aria-invalid={!!erro}
        aria-describedby={erro || dica ? `${id}-dica` : undefined}
        autoComplete="off"
        className={classeCampo}
      />
      {(erro || dica) && (
        <p id={`${id}-dica`} className={`mt-1 text-sm font-semibold ${erro ? '' : 'text-suave'}`}>
          {erro || dica}
        </p>
      )}
    </div>
  )
}

function PassoConta({ c, r, mudar, tentou }) {
  const [ajuda, setAjuda] = useState(false)
  const { erros, diferenca, diferencaTarifa, tarifa, tarifaDigitada } = r.fatura
  const campo = (nome, rotulo, extra) => (
    <Campo
      id={`conta-${nome}`}
      rotulo={rotulo}
      valor={c.conta[nome]}
      aoMudar={(v) => mudar({ conta: { ...c.conta, [nome]: v } })}
      erro={tentou || c.conta[nome] !== '' ? erros[nome] : undefined}
      {...extra}
    />
  )
  return (
    <section className="cartao space-y-4">
      <div>
        <h2 className="text-2xl font-black">Conta real do mês</h2>
        <button onClick={() => setAjuda(true)} className="min-h-11 font-extrabold text-marca underline">
          Onde acho isso na fatura?
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {campo('mes', 'Mês de referência da fatura', { tipo: 'month' })}
        {campo('kwh', 'Consumo (kWh)')}
        {campo('total', 'Valor total pago (R$)')}
        {campo('energia', 'Valor de energia (R$)')}
        {campo('iluminacao', 'Iluminação pública (R$)')}
        {campo('bandeira', 'Bandeira (R$)')}
        {campo('outros', 'Outras taxas (R$)')}
        {campo('tarifa', 'Tarifa (R$ por kWh)', {
          etiqueta: tarifaDigitada ? 'real' : 'estimado',
          dica: !tarifaDigitada && tarifa > 0 && Number.isFinite(tarifa) ? `Calculada: ${num(tarifa, 4)}. Digite aqui para trocar.` : 'Deixe vazio para calcular.',
        })}
      </div>
      {tentou && r.fatura.valida && !r.consistente && <p role="alert" className="font-bold">Confira a soma das parcelas e a tarifa informada antes de avançar.</p>}
      {diferenca !== null && (
        <p role="status" className="rounded-2xl border-2 border-amarelo p-3 font-bold">
          Energia + taxas dá {brl(Math.abs(diferenca))} {diferenca > 0 ? 'a mais' : 'a menos'} que o total pago. Confira os valores.
        </p>
      )}
      {diferencaTarifa !== null && (
        <p role="status" className="rounded-2xl border-2 border-amarelo p-3 font-bold">
          Com a tarifa digitada, a conta fica {brl(Math.abs(diferencaTarifa))} {diferencaTarifa > 0 ? 'acima' : 'abaixo'} dos valores da fatura. Ajuste a tarifa ou os valores para usar esta conta no painel.
        </p>
      )}
      <Folha aberta={ajuda} aoFechar={() => setAjuda(false)} titulo="Onde acho isso na fatura?">
        <ul className="space-y-2 text-lg font-semibold">
          <li>Mês e total: em destaque, perto do vencimento.</li>
          <li>kWh: na linha de consumo ou no histórico.</li>
          <li>Energia: some as linhas cobradas por kWh, já com impostos.</li>
          <li>Taxas: iluminação pública, bandeira e outros itens, em linhas separadas.</li>
        </ul>
      </Folha>
    </section>
  )
}

const novoId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`

function PassoAparelhos({ c, mudar }) {
  const trocar = (id, parte) => mudar({ aparelhos: c.aparelhos.map((ap) => (ap.id === id ? { ...ap, ...parte } : ap)) })
  const por = (modelo, conferido) => mudar({ aparelhos: [...c.aparelhos, { fator: '', ...modelo, id: novoId(), conferido }] })
  function tirar(id) {
    const quantidade = c.leituras.filter(l => l.aparelho === id).length
    if (quantidade && !confirm(`Remover este aparelho e ${quantidade} leitura(s) do rascunho?`)) return
    mudar({ aparelhos: c.aparelhos.filter(ap => ap.id !== id), leituras: c.leituras.filter(l => l.aparelho !== id) })
  }
  const espera = c.espera.trim() !== '' && !(numero(c.espera) >= 0)
  return (
    <section className="space-y-4">
      <div className="cartao">
        <h2 className="text-2xl font-black">Seus aparelhos</h2>
        <p className="font-semibold text-suave">Toque para pôr um aparelho. Os valores são de exemplo, confira na etiqueta do aparelho.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {ATALHOS.map((m) => (
            <button disabled={c.aparelhos.length >= 200} key={m.nome} onClick={() => por(m, false)} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-fundo-2 px-3 font-bold">
              <Icone nome={m.icone} size={18} /> {m.nome}
            </button>
          ))}
          <button
            onClick={() => por({ nome: 'Outro aparelho', icone: 'Plug', comodo: 'sala', potencia: '', horas: '', dias: '30' }, true)}
            disabled={c.aparelhos.length >= 200}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-borda px-3 font-bold"
          >
            <Plus size={18} aria-hidden="true" /> Outro
          </button>
          {c.aparelhos.length >= 200 && <p>Limite de 200 aparelhos atingido.</p>}
        </div>
      </div>
      {c.aparelhos.map((ap) => {
        const erro = erroDoAparelho(ap)
        return (
          <fieldset key={ap.id} className="cartao min-w-0 space-y-3">
            <legend className="sr-only">{ap.nome}</legend>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-lg font-black">
                <Icone nome={ap.icone} size={22} /> {erro ? 'Faltam dados' : kwh(kwhEstimado(ap, c.conta.mes ? new Date(...c.conta.mes.split('-').map(Number), 0).getDate() : 31), 1) + ' por mês'}
              </span>
              <Etiqueta tipo={ap.conferido ? 'estimado' : 'exemplo'} />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="min-w-0">
                <label htmlFor={`nome-${ap.id}`} className="font-extrabold">
                  Nome
                </label>
                <input id={`nome-${ap.id}`} value={ap.nome} maxLength={80} onChange={(e) => trocar(ap.id, { nome: e.target.value })} className={classeCampo} />
              </div>
              <div className="min-w-0">
                <label htmlFor={`comodo-${ap.id}`} className="font-extrabold">
                  Cômodo
                </label>
                <select id={`comodo-${ap.id}`} value={ap.comodo} onChange={(e) => trocar(ap.id, { comodo: e.target.value })} className={classeCampo}>
                  {COMODOS.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.nome}
                    </option>
                  ))}
                </select>
              </div>
              <Campo id={`w-${ap.id}`} rotulo="Potência (W)" valor={ap.potencia} aoMudar={(v) => trocar(ap.id, { potencia: v })} />
              <Campo id={`h-${ap.id}`} rotulo="Horas por dia" dica="Ex.: 0,5 para 30 minutos." valor={ap.horas} aoMudar={(v) => trocar(ap.id, { horas: v })} />
              <Campo id={`d-${ap.id}`} rotulo="Dias por mês (limitados aos dias do mês escolhido)" valor={ap.dias} aoMudar={(v) => trocar(ap.id, { dias: v })} />
              <details open={ap.fator ? true : undefined}>
                <summary className="cursor-pointer font-bold">Ajuste avançado</summary>
                <Campo id={`f-${ap.id}`} rotulo="Fração do tempo na potência indicada" valor={ap.fator} aoMudar={v => trocar(ap.id, { fator: v })} dica="Opcional. Ex.: 0,5 se o compressor fica ligado por metade do tempo." />
              </details>
            </div>
            {erro && <p className="font-bold">{erro} Este aparelho ainda não entra na soma.</p>}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex min-h-11 items-center gap-2 font-bold">
                <input type="checkbox" checked={ap.conferido} onChange={(e) => trocar(ap.id, { conferido: e.target.checked })} className="size-6 accent-[var(--marca)]" />
                Conferi os valores
              </label>
              <button onClick={() => tirar(ap.id)} aria-label={`Tirar ${ap.nome}`} className="botao min-h-11 bg-fundo-2 px-3">
                <Trash2 size={18} aria-hidden="true" /> Tirar
              </button>
            </div>
          </fieldset>
        )
      })}
      <div className="cartao">
        <Campo
          id="espera"
          rotulo="Aparelhos em espera (watts somados)"
          valor={c.espera}
          aoMudar={(v) => mudar({ espera: v })}
          erro={espera ? 'Digite zero ou um número positivo.' : undefined}
          dica="Opcional: o consumo fantasma de roteador, carregadores e TV em espera, 24 h por dia."
        />
      </div>
    </section>
  )
}

function PassoLeituras({ c, mudar }) {
  const [soMes, setSoMes] = useState(false)
  const motivos = classificarLeituras(c)
  const trocar = (i, parte) => mudar({ leituras: c.leituras.map((l, k) => (k === i ? { ...l, ...parte } : l)) })
  return (
    <section className="space-y-4">
      <div className="cartao">
        <h2 className="text-2xl font-black">Leituras reais (opcional)</h2>
        <p className="font-semibold text-suave">
          Para quem tem tomada medidora. O intervalo é o tempo todo em que ela ficou medindo, incluindo o aparelho desligado. Só entram leituras do mês da fatura. A leitura substitui a estimativa e é
          levada para o mês inteiro: meça alguns dias para ficar mais perto da realidade.
        </p>
        {!c.aparelhos.length && <p className="mt-2 font-bold">Ponha um aparelho no passo 2 primeiro.</p>}
        <button
          onClick={() => mudar({ leituras: [...c.leituras, { data: '', aparelho: c.aparelhos[0].id, kwh: '', horas: '' }] })}
          disabled={!c.aparelhos.length || c.leituras.length >= 1000}
          className="botao mt-3 bg-fundo-2 disabled:opacity-40"
        >
          <Plus size={18} aria-hidden="true" /> Nova leitura
        </button>
        {c.leituras.length >= 1000 && <p>Limite de 1.000 leituras atingido.</p>}
        {c.leituras.length > 0 && <label className="mt-3 flex items-center gap-2"><input type="checkbox" checked={soMes} onChange={e => setSoMes(e.target.checked)}/>Mostrar apenas o mês da fatura</label>}
        {c.leituras.length > 0 && <p className="mt-2 text-sm text-suave">A projeção divide os kWh incluídos pelas horas medidas e multiplica pelas horas do mês.</p>}
      </div>
      {c.leituras.map((l, i) => (!soMes || !l.data || l.data.startsWith(c.conta.mes + '-')) && (
        <fieldset key={i} className="cartao min-w-0 space-y-3">
          <legend className="sr-only">Leitura {i + 1}</legend>
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-lg font-black">
              Leitura {i + 1} {leituraValida(l) && <Etiqueta tipo="real" texto="medido" />}
            </span>
            <button onClick={() => mudar({ leituras: c.leituras.filter((_, k) => k !== i) })} aria-label={`Tirar leitura ${i + 1}`} className="botao min-h-11 bg-fundo-2 px-3">
              <Trash2 size={18} aria-hidden="true" /> Tirar
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Campo id={`l-data-${i}`} rotulo="Data" tipo="date" valor={l.data} aoMudar={(v) => trocar(i, { data: v })} />
            <div className="min-w-0">
              <label htmlFor={`l-ap-${i}`} className="font-extrabold">
                Aparelho
              </label>
              <select id={`l-ap-${i}`} value={l.aparelho} onChange={(e) => trocar(i, { aparelho: e.target.value })} className={classeCampo}>
                {c.aparelhos.map((ap) => (
                  <option key={ap.id} value={ap.id}>
                    {ap.nome}
                  </option>
                ))}
              </select>
            </div>
            <Campo id={`l-kwh-${i}`} rotulo="kWh medido" valor={l.kwh} aoMudar={(v) => trocar(i, { kwh: v })} />
            <Campo id={`l-h-${i}`} rotulo="Intervalo (horas)" valor={l.horas} aoMudar={(v) => trocar(i, { horas: v })} />
            <Campo id={`l-inicio-${i}`} rotulo="Hora de início" tipo="time" valor={l.inicio ?? ''} aoMudar={v => trocar(i, { inicio: v })} dica="Com o horário e a duração, o app verifica se duas medições cobrem o mesmo intervalo." />
          </div>
          <p className="font-bold">{motivos[i] ? 'Fora do cálculo. ' + motivos[i] : l.inicio ? 'Incluída na projeção mensal.' : 'Incluída com horário desconhecido. Confira se há sobreposição com outras medições.'}</p>
        </fieldset>
      ))}
    </section>
  )
}

function Resultado({ r }) {
  const { modo } = useApp()
  if (!r.pronta)
    return (
      <section className="cartao">
        <h2 className="text-2xl font-black">Ainda faltam dados</h2>
        <p className="font-semibold text-suave">{!r.consistente ? 'Confira os valores da fatura no passo 1.' : r.invalidos.length ? 'Corrija os aparelhos incompletos no passo 2.' : 'Confira o consumo dos aparelhos e em espera no passo 2.'}</p>
      </section>
    )
  const { fatura } = r
  const explica = Math.round((r.estimado / fatura.kwh) * 100)
  const maior = r.itens[0].kwhMes
  return (
    <section className="space-y-4">
      <div className="cartao">
        <p className="text-sm font-bold text-suave">Referência: {String(r.mes).padStart(2, "0")}/{r.ano} · mês calendário</p>
<h2 className="text-2xl leading-tight font-black">
          Seus aparelhos explicam {explica}% da conta <span className="text-suave">(estimativa)</span>
        </h2>
        <p className="mt-1 text-lg font-semibold">
          {explica < 100 && `Faltam ${100 - explica}%: pode ser aparelho esquecido, uso maior que o informado ou perdas.`}
          {explica > 100 && `Passou ${explica - 100}%: pode ser uso menor que o informado ou potência menor que a digitada.`}
          {explica === 100 && 'A soma bate com a fatura. Isso não garante que cada aparelho esteja certo.'}
        </p>
        <dl className="mt-3 space-y-2">
          <Dado nome="Soma dos aparelhos" valor={kwh(r.estimado, 1)} tipo="estimado" />
          <Dado nome="Consumo da fatura" valor={kwh(fatura.kwh, 1)} tipo="real" />
          <Dado nome="Erro da estimativa" valor={`${r.erro > 0 ? '+' : ''}${num(r.erro, 1)}%`} tipo="estimado" />
          <Dado nome="Total pago" valor={brl(fatura.total)} tipo="real" />
          <Dado nome="Energia" valor={brl(fatura.conta.energia)} tipo={fatura.tarifaDigitada ? 'estimado' : 'real'} />
          <Dado nome="Taxas" valor={brl(fatura.conta.taxas.total)} tipo="real" />
        </dl>
      </div>
      <div className="cartao">
        <h2 className="text-xl font-black">Quanto cada aparelho pesa</h2>
        <p className="font-semibold text-suave">Por mês, só a energia, sem as taxas.</p>
        <ul className="mt-3 space-y-4">
          {r.itens.map((ap) => (
            <li key={ap.id}>
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-bold">
                <span className="flex min-w-0 flex-wrap items-center gap-2">
                  {ap.nome} <Etiqueta tipo={ap.origem} texto={ap.origem === 'projetado' ? 'projeção a partir de leitura' : undefined} />
                </span>
                <span className="tabular-nums">
                  {kwh(ap.kwhMes, 1)} · {brl(calcularConta({ kwh: ap.kwhMes, tarifaKwh: fatura.tarifa }).energia)}
                </span>
              </div>
              <div aria-hidden="true" className="mt-1 h-4 overflow-hidden rounded-full bg-fundo-2">
                <div className="h-full rounded-full bg-marca" style={{ width: `${(ap.kwhMes / maior) * 100}%` }} />
              </div>
              {modo === 'completo' && !ap.standby && <p className="mt-1 text-sm font-semibold text-suave">{`${ap.potencia} W, ${ap.horas} h por dia, ${ap.dias} dias`}</p>}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm font-semibold text-suave">
          Real: da fatura ou de medição (a medição é levada para o mês inteiro). Estimado: calculado com o que você digitou. Exemplo: valor padrão ainda não confirmado.
        </p>
      </div>
    </section>
  )
}

function Dado({ nome, valor, tipo }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-borda pt-2">
      <dt className="flex flex-wrap items-center gap-2 font-semibold">
        {nome} <Etiqueta tipo={tipo} />
      </dt>
      <dd className="text-lg font-black tabular-nums">{valor}</dd>
    </div>
  )
}
