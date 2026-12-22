// Prévia da data limite (RN23): usada pelo "Novo empréstimo" e pelo "Aprovar e emprestar"/"Registrar empréstimo" de um pedido.
import { useEffect, useState } from 'react'
import { api } from '../../api/cliente'
import { useContaTrabalho } from '../../contexto/contaTrabalho'
import type { Previa } from './tipos'

/** Espera a pessoa parar de digitar antes de pedir a prévia. */
const ESPERA_PREVIA_MS = 250

/**
 * Texto da prévia ("Data limite: … — faltam N dias") assim que o prazo é preenchido, pedido em
 * GET /emprestimos/previa. Sem prazo (ou com erro), null.
 */
export function usePreviaPrazo(prazo: string, dataEmprestimo: string): string | null {
  const { comConta } = useContaTrabalho()
  const [previa, setPrevia] = useState<{ chave: string; texto: string | null } | null>(null)
  const chavePrevia = prazo.trim() ? `${prazo.trim()}|${dataEmprestimo}` : null
  useEffect(() => {
    if (chavePrevia === null) return
    const [prazoDias, data] = chavePrevia.split('|')
    let ativo = true
    const espera = setTimeout(() => {
      const query = new URLSearchParams({ prazo_dias: prazoDias })
      if (data) query.set('data_emprestimo', data)
      api<Previa>(comConta(`/emprestimos/previa?${query}`))
        .then(r => { if (ativo) setPrevia({ chave: chavePrevia, texto: r.texto }) })
        .catch(() => { if (ativo) setPrevia({ chave: chavePrevia, texto: null }) })
    }, ESPERA_PREVIA_MS)
    return () => { ativo = false; clearTimeout(espera) }
  }, [chavePrevia, comConta])
  return previa && previa.chave === chavePrevia ? previa.texto : null
}
