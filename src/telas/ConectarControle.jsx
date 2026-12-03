import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import Tela from '../components/Tela'
import { useApp } from '../estado'
import { usePainelRemoto } from '../lib/usePainelRemoto'

const botao = 'botao border border-borda bg-fundo-2 px-4'

export default function ConectarControle() {
  const { chavePainel, vincularPainel, ir, tutorial } = useApp()
  const { estado, erro, comando } = usePainelRemoto(tutorial ? '' : chavePainel, tutorial ? undefined : vincularPainel)
  const [endereco, setEndereco] = useState('')
  const [imagem, setImagem] = useState(null)
  const [aviso, setAviso] = useState('')
  const [pendente, setPendente] = useState(false)
  const aguardando = useRef(null)
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
  const url = new URL(location.pathname, location.origin)
  const ip = endereco || estado?.ips?.[0]
  if (local && ip) url.hostname = ip
  url.searchParams.set('controle', estado?.codigo ?? '')
  const link = estado?.codigo ? url.href : ''
  const segundos = Math.max(0, Math.ceil(((estado?.expiraEm ?? 0) - (estado?.agora ?? 0)) / 1000))

  useEffect(() => {
    if (!link) return
    let ativo = true
    QRCode.toDataURL(link, { width: 300, margin: 4 }).then(src => {
      if (ativo) setImagem({ link, src })
    }).catch(() => { if (ativo) setAviso('Abra o link do convite no celular.') })
    return () => { ativo = false }
  }, [link])

  useEffect(() => {
    if (!estado?.codigo) return
    if (!estado.celularEntrou) aguardando.current = estado.codigo
    else if (aguardando.current === estado.codigo) ir('inicio', true)
  }, [estado, ir])

  async function executar(acao) {
    if (pendente) return
    setPendente(true)
    try {
      await comando(acao)
      setAviso(acao === 'reiniciar' ? 'Consumo zerado e aparelhos desligados.' : '')
      if (acao === 'encerrar') ir('inicio', true)
    } catch (e) {
      setAviso(e.message)
    } finally { setPendente(false) }
  }

  return (
    <Tela titulo="Conectar controle da casa" voltar="inicio">
      <section className="cartao mx-auto max-w-md space-y-4">
        {erro && <p role="alert">{erro}</p>}
        {!estado && !erro && <p role="status">Preparando o QR code…</p>}
        {link && <>
          <p className="font-bold">Escaneie com a câmera do celular no mesmo Wi-Fi.</p>
          {imagem?.link === link && <img src={imagem.src} width="300" height="300" className="mx-auto h-auto max-w-full rounded-xl" alt="QR code do controle remoto da casa"/>}
          <p role="status">{estado.celularEntrou ? (estado.conectado ? 'Celular conectado' : 'Celular desconectado') : 'Aguardando o celular'} · {Math.floor(segundos / 60)}:{String(segundos % 60).padStart(2, '0')}</p>
          {estado.celularEntrou && <p className="text-sm text-suave">Este convite já está vinculado. Para conectar outro celular, gere um novo QR.</p>}
          {local && estado.ips?.length > 1 && <label className="block">Rede do computador
            <select className="mt-1 block w-full bg-fundo-2 p-2" value={ip} onChange={e => setEndereco(e.target.value)}>{estado.ips.map(v => <option key={v}>{v}</option>)}</select>
          </label>}
          <a href={link} className="block font-bold text-marca underline" target="_blank" rel="noreferrer">Abrir link do convite</a>
        </>}
        {estado && <>
          <button className="botao w-full bg-marca text-sobre-marca" onClick={() => ir('inicio', true)}>Ver fatura no Início</button>
          <div className="flex flex-wrap gap-2">
            <button className={botao} disabled={pendente} onClick={() => {
              if (!estado.celularEntrou || confirm('Desconectar o celular atual e gerar outro QR?')) executar('convidar')
            }}>Gerar novo QR</button>
            {link && <button className={botao} disabled={pendente} onClick={() => executar('encerrar')}>Encerrar controle</button>}
            <button className={botao} disabled={pendente} onClick={() => { if (confirm('Zerar o consumo e desligar todos os aparelhos?')) executar('reiniciar') }}>Reiniciar casa</button>
          </div>
        </>}
        {aviso && <p role="status">{aviso}</p>}
      </section>
    </Tela>
  )
}
