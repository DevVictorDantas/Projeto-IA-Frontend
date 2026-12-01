// Peças comuns das telas de objetos (listas da espec, tipo e textos).

/** RN07 — categorias (a lista da API, quando vier, tem prioridade). */
export const CATEGORIAS = ['CD', 'DVD/Blu-ray', 'Video game', 'Livro', 'Jogo de tabuleiro', 'Ferramentas', 'Outros']
/** RN08 — estados de conservação. */
export const ESTADOS = ['Novo', 'Ótimo', 'Bom', 'Regular', 'Danificado']

export type ObjetoResumo = {
  id: string
  nome: string
  categoria: string
  estado_conservacao: string
  status: string
  status_texto: string
  atrasado: boolean
  emprestimo_aberto_id?: string | null
  /** RN79 — versão da foto (ISO); null = sem foto. */
  foto_atualizada_em?: string | null
  /** Detalhes técnicos (modelo, voltagem, acessórios…); null = sem observação. */
  observacao?: string | null
}

/** HU05 — texto da confirmação. LACUNA (HU05): a espec não define; é o do protótipo. */
export function confirmacaoExclusao(nome: string): string {
  return `Excluir o objeto "${nome}"? O histórico de empréstimos dele também será excluído.`
}
