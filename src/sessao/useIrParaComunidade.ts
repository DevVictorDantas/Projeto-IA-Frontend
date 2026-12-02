import { useCallback } from 'react'
import { api, guardarComunidade } from '../api/cliente'
import { guardarUltimaComunidade, useSessao, type Conta } from './contexto'

/**
 * Recarrega a conta (GET /auth/eu), para que o acesso novo (uso pessoal, convite) apareça, e passa
 * a trabalhar na comunidade indicada. Erros da API sobem para quem chamou.
 */
export function useIrParaComunidade(): (comunidadeId: string) => Promise<void> {
  const { atualizarConta } = useSessao()
  return useCallback(async (comunidadeId: string) => {
    const conta = await api<Conta>('/auth/eu')
    atualizarConta(conta)
    if (conta.comunidades.some(c => c.id === comunidadeId)) {
      guardarComunidade(comunidadeId)
      guardarUltimaComunidade(conta.id, comunidadeId)
    }
  }, [atualizarConta])
}
