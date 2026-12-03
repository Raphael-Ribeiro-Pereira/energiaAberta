import { useEffect, useState } from 'react'
import { chamar } from './apiCasaDemo'
import { chaveSessao } from './armazenamento'

// Só a página de pareamento pode abrir uma casa. O Início apenas acompanha a casa vinculada.
export function usePainelRemoto(chavePainel, aoAbrirConvite) {
  const [amostra, setAmostra] = useState(null)
  const [erro, setErro] = useState('')
  useEffect(() => {
    if (!chavePainel && !aoAbrirConvite) return
    let chave = chavePainel || chaveSessao('ea:casa-demo')
    let preparar = Boolean(aoAbrirConvite)
    let ativo = true
    let ocupado = false
    let indisponivel = false
    const consultar = async () => {
      if (!ativo || ocupado || indisponivel) return
      ocupado = true
      try {
        const dados = chave ? await chamar({ acao: 'estado', chave }) : await chamar({ acao: 'criar' })
        if (!ativo) return
        chave ||= dados.chave
        let estado = dados
        if (preparar) {
          if (!dados.codigo) estado = await chamar({ acao: 'convidar', chave })
          if (!ativo) return
          preparar = false
          aoAbrirConvite(chave)
        }
        setAmostra(anterior => anterior?.chave === chave && anterior.estado.agora > estado.agora ? anterior : { chave, estado })
        setErro('')
      } catch (e) {
        if (!ativo) return
        if (e.status === 410) {
          setAmostra(null)
          if (aoAbrirConvite) {
            chave = ''
            preparar = true
          } else indisponivel = true
        }
        if (e.status === 410) setErro(aoAbrirConvite ? 'A casa anterior terminou. Preparando um novo convite…' : 'A casa anterior terminou. Abra o QR para iniciar outra sessão.')
        else setErro(e.status ? e.message : 'Sem conexão com a casa. Tentando novamente…')
      } finally {
        ocupado = false
      }
    }
    const timer = setInterval(consultar, 1000)
    window.addEventListener('focus', consultar)
    queueMicrotask(consultar)
    return () => {
      ativo = false
      clearInterval(timer)
      window.removeEventListener('focus', consultar)
    }
  }, [chavePainel, aoAbrirConvite])

  async function comando(acao) {
    const estado = await chamar({ acao, chave: chavePainel })
    setAmostra({ chave: chavePainel, estado })
    setErro('')
  }

  return { estado: amostra?.chave && amostra.chave === chavePainel ? amostra.estado : null, erro, comando }
}
