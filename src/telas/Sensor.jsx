import { useEffect, useState } from 'react'
import { Check, ChevronRight, Clock, Radar, TriangleAlert, Wifi, X } from 'lucide-react'
import { useApp } from '../estado.jsx'
import { ler, salvar } from '../lib/armazenamento'
import info from '../data/sensor.json'
import Tela from '../components/Tela.jsx'
import Icone from '../components/Icone.jsx'
import Faisca from '../components/Faisca.jsx'
import { iconeDaCor } from '../components/LinhaAparelho.jsx'

const ETAPAS = ['O que é', 'Nível', 'Materiais', 'Instalação', 'Conectar']

// Passo a passo do sensor (padrão de configuração do Google Home): só visual, nada é conectado de verdade
export default function Sensor() {
  const { sensor, ir } = useApp()
  const [etapa, setEtapa] = useState(sensor ? 4 : 0)
  const [nivelId, setNivelId] = useState(() => ler('nivel', 'simples'))
  const nivel = info.niveis.find((n) => n.id === nivelId) ?? info.niveis[0]
  useEffect(() => {
    salvar('nivel', nivelId)
  }, [nivelId])

  return (
    <Tela titulo="Conectar sensor" subtitulo="Simulação: nenhum aparelho real é conectado" voltar="mais">
      <section className="cartao mb-6">
        <h2 className="text-2xl leading-tight font-black">Para testar em casa, sem mexer no quadro</h2>
        <p className="mt-1 font-semibold text-suave">
          Use uma tomada inteligente com medição de energia (16 A, Wi-Fi 2,4 GHz), um aparelho por vez. Confira na etiqueta se o aparelho fica dentro do limite da
          tomada. Não use com chuveiro elétrico.
        </p>
        <ol className="mt-3 list-decimal space-y-1 pl-6 font-bold">
          <li>Ligue a tomada medidora na parede e o aparelho nela.</li>
          <li>Depois de alguns dias, anote a leitura de kWh e por quantas horas ela mediu.</li>
          <li>Digite a leitura na tela Minha casa.</li>
        </ol>
        <button onClick={() => ir('casa')} className="botao mt-4 w-full bg-fundo-2 text-marca">
          Abrir Minha casa <ChevronRight size={20} aria-hidden="true" />
        </button>
      </section>

      <h2 className="mb-2 text-2xl font-black">Medidor no quadro: ideia ainda a validar</h2>
      <ol className="mb-4 grid grid-cols-5 gap-1.5">
        {ETAPAS.map((nome, i) => (
          <li key={nome}>
            <button onClick={() => setEtapa(i)} aria-current={etapa === i ? 'step' : undefined} aria-label={`Etapa ${i + 1}: ${nome}`} className="w-full py-2 text-left">
              <span className={`block h-2 rounded-full transition-colors duration-300 ${i <= etapa ? 'bg-marca' : 'bg-borda'}`} />
              {/* no celular 5 nomes não cabem lado a lado: aparecem só em telas maiores */}
              <span className={`mt-1 hidden text-sm leading-tight font-extrabold sm:block ${i === etapa ? 'text-texto' : 'text-suave'}`}>
                {i + 1}. {nome}
              </span>
            </button>
          </li>
        ))}
      </ol>
      <p className="-mt-3 mb-4 text-lg font-extrabold sm:hidden">
        Etapa {etapa + 1} de {ETAPAS.length}: {ETAPAS[etapa]}
      </p>

      {/* Fica em todas as etapas: dá para pular etapas pela barra acima */}
      <div className="mb-4 flex items-start gap-3 rounded-2xl border-2 border-laranja bg-laranja/10 p-3">
        <TriangleAlert size={28} aria-hidden="true" className="shrink-0" style={{ color: iconeDaCor('var(--laranja)') }} />
        <p className="font-bold">
          Não abra o quadro de luz: pode dar choque grave. A instalação no quadro de disjuntores é SOMENTE por eletricista qualificado. Quem corta a energia num curto, fuga ou sobrecarga são os
          aparelhos de proteção do quadro (disjuntor, DR), sozinhos. O app só mostra.
        </p>
      </div>

      <div key={etapa} className="animate-entrar">
        {etapa === 0 && <OQueE />}
        {etapa === 1 && <Nivel escolhido={nivel.id} aoEscolher={setNivelId} />}
        {etapa === 2 && <Materiais nivel={nivel} />}
        {etapa === 3 && <Instalacao nivel={nivel} />}
        {etapa === 4 && <Conectar />}
      </div>

      {etapa < 4 && (
        <div className="mt-4 flex gap-3">
          {etapa > 0 && (
            <button onClick={() => setEtapa(etapa - 1)} className="botao flex-1 bg-fundo-2">
              Anterior
            </button>
          )}
          <button onClick={() => setEtapa(etapa + 1)} className="botao flex-[2] bg-marca text-lg text-sobre-marca">
            Próximo <ChevronRight aria-hidden="true" />
          </button>
        </div>
      )}
    </Tela>
  )
}

function OQueE() {
  return (
    <section className="cartao space-y-3">
      <Ilustracao />
      <h2 className="text-2xl leading-tight font-black">Um medidor pequeno no quadro de luz</h2>
      <p className="font-semibold text-suave">
        O sensor fica no quadro de disjuntores e mede, a cada segundo, quanta energia a casa está usando. Ele manda tudo pelo Wi-Fi para o app. A ideia é o app
        reconhecer cada aparelho pelo "jeito" que ele consome (isso ainda precisa ser validado).
      </p>
      <ul className="space-y-1.5 font-bold">
        {['Não precisa trocar a fiação', 'Não precisa mexer em cada tomada', 'Instalado uma vez só, por um eletricista'].map((texto) => (
          <li key={texto} className="flex items-start gap-2">
            <Check size={20} strokeWidth={3} aria-hidden="true" className="mt-0.5 shrink-0 text-ciano" /> {texto}
          </li>
        ))}
      </ul>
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

// Três níveis de instalação: cada um diz o que faz e, tão importante quanto, o que NÃO faz
function Nivel({ escolhido, aoEscolher }) {
  return (
    <section className="space-y-3">
      <div className="cartao">
        <h2 className="text-2xl font-black">Escolha o nível</h2>
        <p className="font-semibold text-suave">Dá para começar no Simples e subir depois. Os aparelhos citados são exemplos de mercado, a confirmar.</p>
      </div>
      {info.niveis.map((n) => {
        const ativo = n.id === escolhido
        return (
          <button
            key={n.id}
            onClick={() => aoEscolher(n.id)}
            aria-pressed={ativo}
            className={`cartao block w-full border-2 text-left transition-colors ${ativo ? 'border-marca bg-marca/10' : 'border-borda'}`}
          >
            <span className="flex items-start justify-between gap-3">
              <span>
                <span className="block text-2xl leading-tight font-black">{n.nome}</span>
                <span className="block text-lg font-bold text-suave">{n.resumo}</span>
              </span>
              <span className={`grid size-8 shrink-0 place-items-center rounded-full border-2 ${ativo ? 'border-marca bg-marca text-sobre-marca' : 'border-borda'}`}>
                {ativo && <Check size={18} strokeWidth={3} aria-hidden="true" />}
              </span>
            </span>
            <span className="mt-2 flex items-center gap-2 font-bold">
              <Clock size={18} aria-hidden="true" /> {n.tempo}
            </span>
            <span className="mt-3 block space-y-1.5">
              {n.faz.map((t) => (
                <span key={t} className="flex items-start gap-2 font-semibold">
                  <Check size={20} strokeWidth={3} aria-hidden="true" className="mt-0.5 shrink-0 text-ciano" /> {t}
                </span>
              ))}
            </span>
            <span className="mt-3 block space-y-1.5 rounded-2xl bg-fundo-2 p-3">
              <span className="block font-black">O que não faz</span>
              {n.naoFaz.map((t) => (
                <span key={t} className="flex items-start gap-2 font-semibold text-suave">
                  <X size={20} strokeWidth={3} aria-hidden="true" className="mt-0.5 shrink-0" /> {t}
                </span>
              ))}
            </span>
          </button>
        )
      })}
    </section>
  )
}

// Duas listas: o que a moradora deixa pronto (marca o que já fez) e o que o eletricista traz (só leitura)
function Materiais({ nivel }) {
  const [tenho, setTenho] = useState([])
  const alternar = (i) => setTenho((lista) => (lista.includes(i) ? lista.filter((x) => x !== i) : [...lista, i]))
  return (
    <section className="cartao">
      <h2 className="text-2xl font-black">O que você deixa pronto</h2>
      <p className="font-semibold text-suave">Toque para marcar o que já fez. (lista ilustrativa)</p>
      <ul className="mt-3 space-y-2">
        {info.paraVoce.map((m, i) => {
          const ok = tenho.includes(i)
          return (
            <li key={m.nome}>
              <button
                onClick={() => alternar(i)}
                aria-pressed={ok}
                className={`flex w-full items-start gap-3 rounded-2xl border-2 p-3 text-left transition-colors ${ok ? 'border-ciano bg-ciano/10' : 'border-borda'}`}
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-fundo-2">
                  <Icone nome={m.icone} size={24} />
                </span>
                <span className="flex-1">
                  <span className="block leading-tight font-extrabold">{m.nome}</span>
                  <span className="font-semibold text-suave">{m.detalhe}</span>
                </span>
                <span className={`grid size-8 shrink-0 place-items-center rounded-full border-2 ${ok ? 'border-ciano bg-ciano text-sobre-marca' : 'border-borda'}`}>
                  {ok && <Check size={18} strokeWidth={3} aria-hidden="true" />}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      <p className="mt-3 font-extrabold">
        {tenho.length} de {info.paraVoce.length} itens
      </p>

      <h2 className="mt-6 text-2xl font-black">O que o eletricista traz</h2>
      <p className="font-semibold text-suave">Nível {nivel.nome}. Você não precisa comprar nada disso.</p>
      <ul className="mt-3 space-y-2">
        {nivel.equipamentos.map((m) => (
          <li key={m.nome} className="flex items-start gap-3 rounded-2xl bg-fundo-2 p-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-cartao">
              <Icone nome={m.icone} size={24} />
            </span>
            <span className="flex-1">
              <span className="block leading-tight font-extrabold">{m.nome}</span>
              <span className="block font-semibold text-suave">{m.detalhe}</span>
              {m.exemplo && <span className="mt-1 block text-sm font-bold text-suave italic">{m.exemplo}</span>}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Instalacao({ nivel }) {
  return (
    <section className="cartao space-y-4">
      <div>
        <h2 className="text-2xl font-black">Como é a instalação</h2>
        <p className="font-bold text-suave">
          Nível {nivel.nome} · {nivel.tempo}
        </p>
      </div>
      <ol className="space-y-3">
        {nivel.passos.map((passo, i) => (
          <li key={i} className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-marca text-lg font-black text-sobre-marca">{i + 1}</span>
            <p className="pt-1.5 font-semibold">{passo}</p>
          </li>
        ))}
      </ol>
      <p className="text-sm font-semibold text-suave">O que você vai ver na visita. Baseado em pesquisa de mercado. Ainda precisa ser revisado por um engenheiro eletricista.</p>
    </section>
  )
}

// Nomes parecidos com os de roteador de operadora: a rede 5 GHz costuma ter o mesmo nome com "5G" no fim
const REDES = ['VIVO-8F2A', 'VIVO-8F2A-5G', 'CLARO_A41C']

// Simula: confirmar instalação → procurar → achar → escolher Wi-Fi → senha → conectar → pronto
function Conectar() {
  const { sensor, setSensor, ir } = useApp()
  const [fase, setFase] = useState(sensor ? 'pronto' : 'parado')
  const [instalado, setInstalado] = useState(false)
  const [rede, setRede] = useState(null)
  const [senha, setSenha] = useState('')
  const [verSenha, setVerSenha] = useState(false)
  const [erro, setErro] = useState('')

  useEffect(() => {
    if (fase === 'procurando') {
      const t = setTimeout(() => setFase('achou'), 2600)
      return () => clearTimeout(t)
    }
    if (fase === 'conectando') {
      const t = setTimeout(() => {
        setFase('pronto')
        setSensor(true)
      }, 2500)
      return () => clearTimeout(t)
    }
  }, [fase, setSensor])

  function escolher(nome) {
    if (nome.includes('5G')) return setErro('Esse sensor usa a rede 2,4 GHz. Escolha a rede com o mesmo nome, sem o "5G" no fim.')
    setErro('')
    setRede(nome)
    setSenha('')
    setFase('senha')
  }

  function conectar(evento) {
    evento.preventDefault()
    // WPA2 exige pelo menos 8 caracteres
    if (senha.length < 8) return setErro('A senha do Wi-Fi tem pelo menos 8 letras ou números. Confira na etiqueta do roteador.')
    setErro('')
    setFase('conectando')
  }

  const cancelar = (
    <button onClick={() => setFase('parado')} className="botao mt-4 w-full bg-fundo-2">
      Cancelar
    </button>
  )

  return (
    <section className="cartao text-center">
      {(fase === 'parado' || fase === 'procurando') && (
        <>
          <div className="relative mx-auto my-4 grid size-48 place-items-center">
            {fase === 'procurando' &&
              [0, 1, 2].map((i) => (
                <span key={i} className="absolute inset-0 animate-radar rounded-full border-4 border-ciano" style={{ animationDelay: `${i * 0.6}s` }} />
              ))}
            <span className="grid size-24 place-items-center rounded-full bg-marca text-sobre-marca shadow-xl">
              <Radar size={44} aria-hidden="true" className={fase === 'procurando' ? 'animate-girar' : ''} />
            </span>
          </div>
          {fase === 'parado' ? (
            <>
              <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-fundo-2 p-4 text-left text-lg font-bold">
                <input type="checkbox" checked={instalado} onChange={(e) => setInstalado(e.target.checked)} className="mt-1 size-6 shrink-0 accent-[var(--marca)]" />
                O eletricista já instalou o sensor e fechou o quadro.
              </label>
              <button
                onClick={() => setFase('procurando')}
                disabled={!instalado}
                className="botao mt-4 w-full bg-marca text-lg text-sobre-marca disabled:opacity-40"
              >
                Procurar sensor
              </button>
              {!instalado && <p className="mt-2 font-semibold text-suave">Ainda não tem o sensor? Veja as etapas 2 e 3.</p>}
            </>
          ) : (
            <>
              <p className="text-lg font-bold" role="status">
                Procurando o sensor…
              </p>
              {cancelar}
            </>
          )}
        </>
      )}

      {fase === 'achou' && (
        <div className="text-left">
          <p className="text-center text-lg font-semibold">Encontramos:</p>
          <p className="text-center text-2xl font-black">Sensor EA-01 (simulado)</p>
          <h3 className="mt-4 text-lg font-black">Escolha o Wi-Fi da casa</h3>
          <ul className="mt-2 space-y-2">
            {REDES.map((nome) => (
              <li key={nome}>
                <button onClick={() => escolher(nome)} className="flex min-h-14 w-full items-center gap-3 rounded-2xl bg-fundo-2 px-4 font-extrabold">
                  <Wifi aria-hidden="true" /> {nome}
                </button>
              </li>
            ))}
          </ul>
          {erro && (
            <p role="alert" className="mt-3 rounded-2xl bg-amarelo/20 p-3 font-bold">
              {erro}
            </p>
          )}
          {cancelar}
        </div>
      )}

      {fase === 'senha' && (
        <form onSubmit={conectar} className="text-left" noValidate>
          <label htmlFor="senha-wifi" className="text-lg font-black">
            Senha do Wi-Fi {rede}
          </label>
          <p className="font-semibold text-suave">Costuma estar na etiqueta embaixo do roteador. Letras maiúsculas e minúsculas fazem diferença.</p>
          <input
            id="senha-wifi"
            type={verSenha ? 'text' : 'password'}
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            className="mt-3 min-h-14 w-full rounded-2xl border-2 border-borda bg-fundo-2 px-4 text-lg font-bold"
          />
          <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-3 font-bold">
            <input type="checkbox" checked={verSenha} onChange={(e) => setVerSenha(e.target.checked)} className="size-6 accent-[var(--marca)]" />
            Mostrar a senha
          </label>
          {erro && (
            <p role="alert" className="mt-3 rounded-2xl bg-amarelo/20 p-3 font-bold">
              {erro}
            </p>
          )}
          <button type="submit" className="botao mt-4 w-full bg-marca text-lg text-sobre-marca">
            Conectar
          </button>
          <button
            type="button"
            onClick={() => {
              setErro('')
              setFase('achou')
            }}
            className="botao mt-2 w-full bg-fundo-2"
          >
            Escolher outra rede
          </button>
        </form>
      )}

      {fase === 'conectando' && (
        <div className="py-6" role="status">
          <Wifi size={56} aria-hidden="true" className="mx-auto animate-pulse text-marca" />
          <p className="mt-3 text-lg font-bold">Conectando ao {rede}…</p>
          <div className="mt-4 h-3 overflow-hidden rounded-full bg-fundo-2">
            <div className="h-full animate-carregar rounded-full bg-amarelo" />
          </div>
          {cancelar}
        </div>
      )}

      {fase === 'pronto' && (
        <div className="py-2">
          <div className="relative mx-auto w-fit">
            <Faisca tamanho={90} />
            <span className="absolute -right-3 bottom-2 grid size-10 place-items-center rounded-full bg-ciano text-sobre-marca shadow-lg">
              <Check size={24} strokeWidth={3} aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-black">Sensor conectado</p>
          <p className="font-semibold text-suave">(simulação) Agora o app receberia as medições em tempo real.</p>
          <p className="mt-2 font-semibold text-suave">Nos primeiros dias o app ainda está aprendendo a sua casa. Se o sensor ficar sem sinal, não abra o quadro: veja se o roteador está ligado.</p>
          <button onClick={() => ir('inicio')} className="botao mt-4 w-full bg-marca text-lg text-sobre-marca">
            Ver meu painel
          </button>
          <button
            onClick={() => {
              setSensor(false)
              setFase('parado')
            }}
            className="botao mt-2 w-full text-suave"
          >
            Desconectar (simulação)
          </button>
        </div>
      )}
    </section>
  )
}
