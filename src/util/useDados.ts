import { useCallback, useEffect, useState } from 'react'
import { ErroApi, MSG_SEM_SERVIDOR, api } from '../api/cliente'

export type Dados<T> = {
  /** Última resposta carregada. Enquanto recarrega, continua com a anterior (sem piscar a tela). */
  dados: T | null
  /** Mensagens do erro da última carga (ex.: ["Objeto não encontrado"]). */
  erro: string[] | null
  carregando: boolean
  recarregar(): void
}

/** Carrega `GET caminho` e recarrega quando o caminho muda. `null` = não carregar ainda. */
export function useDados<T>(caminho: string | null): Dados<T> {
  const [versao, setVersao] = useState(0)
  const chave = caminho === null ? null : `${versao}:${caminho}`
  const [estado, setEstado] = useState<{ chave: string | null; dados: T | null; erro: string[] | null }>({
    chave: null,
    dados: null,
    erro: null,
  })

  useEffect(() => {
    if (caminho === null || chave === null) return
    let ativo = true
    api<T>(caminho)
      .then(dados => { if (ativo) setEstado({ chave, dados, erro: null }) })
      .catch((e: unknown) => {
        if (ativo) setEstado({ chave, dados: null, erro: e instanceof ErroApi ? e.mensagens : [MSG_SEM_SERVIDOR] })
      })
    return () => { ativo = false }
  }, [caminho, chave])

  const recarregar = useCallback(() => setVersao(v => v + 1), [])
  return { dados: estado.dados, erro: estado.erro, carregando: chave !== null && estado.chave !== chave, recarregar }
}
