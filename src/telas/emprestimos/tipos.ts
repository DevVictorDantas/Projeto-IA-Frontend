// Formatos devolvidos pela API de empréstimos (../backend/app/rotas/emprestimos.py, função _item).

export type SituacaoFiltro = 'Vigente' | 'Atrasado' | 'Encerrado'
export const SITUACOES: SituacaoFiltro[] = ['Vigente', 'Atrasado', 'Encerrado']

export const ESTADOS = ['Novo', 'Ótimo', 'Bom', 'Regular', 'Danificado'] // RN08

export type ItemEmprestimo = {
  id: string
  conta_id: string
  objeto: { id: string; nome: string }
  contato: { id: string | null; nome: string }
  data_emprestimo: string
  prazo_dias: number
  data_limite: string
  vencimento_efetivo: string | null
  /** Ativo, Atrasado, Devolvido ou Não devolvido */
  situacao: string
  situacao_filtro: SituacaoFiltro
  texto_prazo: string | null
  texto_lista: string
  estado_saida: string
  estado_retorno: string | null
  data_devolucao: string | null
  dias_atraso_devolucao: number | null
  solicitada_pelo_dono: boolean
  data_prevista_devolucao: string | null
  observacao: string | null
  justificativa_devolucao: string | null
  motivo_nao_devolucao: string | null
  acoes: { renovar: boolean; registrar_devolucao: boolean; registrar_nao_devolucao: boolean; editar_observacao: boolean }
  aviso_renovacao: string | null
  confirmacao_exclusao: string
}

export type Renovacao = {
  data_renovacao: string
  dias_adicionais: number
  data_limite_anterior: string
  data_limite_nova: string
}

export type DetalheEmprestimo = ItemEmprestimo & { renovacoes: Renovacao[] }

export type ListaEmprestimos = { filtros: SituacaoFiltro[]; itens: ItemEmprestimo[]; mensagem: string | null }

export type OpcoesEmprestimo = {
  hoje: string
  objetos: { id: string; conta_id: string; nome: string; estado_conservacao: string }[]
  mensagem_objetos: string | null
  contatos: { id: string; conta_id: string; nome: string; bloqueado: boolean; mensagem: string | null }[]
}

export type Previa = { data_limite: string | null; texto: string | null }
