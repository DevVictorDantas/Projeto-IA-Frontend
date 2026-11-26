import { SITUACOES, type SituacaoFiltro } from './tipos'

// FORA DA ESPEC (decisão do dono, substitui a RN43): no primeiro acesso a lista abre sem filtro
// (todas as situações); depois mantém as situações que o usuário marcou.
const CHAVE = 'emprestaAi.filtroEmprestimos'

export function lerFiltro(): SituacaoFiltro[] {
  try {
    const bruto = localStorage.getItem(CHAVE)
    if (bruto === null) return [...SITUACOES]
    const lista = JSON.parse(bruto)
    return Array.isArray(lista) ? SITUACOES.filter(s => lista.includes(s)) : [...SITUACOES]
  } catch {
    return [...SITUACOES]
  }
}

export function guardarFiltro(filtro: SituacaoFiltro[]): void {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(filtro))
  } catch {
    // sem storage: o filtro vale só nesta visita
  }
}

/** Query da lista. Nenhuma situação marcada = sem filtro (a API traz todos). */
export function caminhoLista(filtro: SituacaoFiltro[]): string {
  const query = filtro.map(s => `situacao=${encodeURIComponent(s)}`).join('&')
  return query ? `/emprestimos?${query}` : '/emprestimos'
}
