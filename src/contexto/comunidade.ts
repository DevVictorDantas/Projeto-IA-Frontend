import { useCallback, useSyncExternalStore } from 'react'
import { aoMudarComunidade, guardarComunidade, lerComunidade } from '../api/cliente'
import { useSessao, type ComunidadeDaConta } from '../sessao/contexto'

export type Comunidade = {
  /** Comunidade em que se está trabalhando; null se a conta não tem nenhuma. */
  atual: ComunidadeDaConta | null
  /** Guarda a comunidade (cabeçalho X-Comunidade dos próximos pedidos). */
  escolher(id: string): void
  /** Administrador da comunidade atual ou da plataforma. */
  admin: boolean
}

/** Comunidade atual: a guardada na sessão do navegador, senão a primeira da conta. */
export function useComunidade(): Comunidade {
  const { conta } = useSessao()
  const guardada = useSyncExternalStore(aoMudarComunidade, lerComunidade, () => null)
  const lista = conta?.comunidades ?? []
  const atual = lista.find(c => c.id === guardada) ?? lista[0] ?? null
  const escolher = useCallback((id: string) => guardarComunidade(id), [])
  const admin = !atual?.convidado && (atual?.papel === 'Administrador' || (conta?.administrador_plataforma ?? false))
  return { atual, escolher, admin }
}
