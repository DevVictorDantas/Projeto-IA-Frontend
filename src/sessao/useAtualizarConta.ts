import { useCallback } from 'react'
import { api } from '../api/cliente'
import { useSessao, type Conta } from './contexto'

/**
 * Busca a conta da sessão de novo (GET /auth/eu) e a troca na sessão, para que comunidades novas
 * (pedido de participação, aprovação, comunidade criada) apareçam no menu. Falha em silêncio:
 * a tela continua com a conta que já tinha.
 */
export function useAtualizarConta(): () => Promise<void> {
  const { atualizarConta } = useSessao()
  return useCallback(async () => {
    try {
      atualizarConta(await api<Conta>('/auth/eu'))
    } catch {
      // mantém a conta atual
    }
  }, [atualizarConta])
}
