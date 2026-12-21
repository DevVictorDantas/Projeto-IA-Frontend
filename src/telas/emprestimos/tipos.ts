// Formatos devolvidos pela API de empréstimos (../backend/app/rotas/emprestimos.py, função _item).

export type SituacaoFiltro = 'Vigente' | 'Atrasado' | 'Encerrado' | 'Cancelado'
export const SITUACOES: SituacaoFiltro[] = ['Vigente', 'Atrasado', 'Encerrado', 'Cancelado']
/** Situações marcadas quando não há escolha guardada: cancelados só aparecem se o usuário marcar "Cancelado". */
export const SITUACOES_PADRAO: SituacaoFiltro[] = ['Vigente', 'Atrasado', 'Encerrado']

export const ESTADOS = ['Novo', 'Ótimo', 'Bom', 'Regular', 'Danificado'] // RN08

export type AvisoDevolucaoDono = {
  data_devolucao: string
  comentario: string | null
  informado_em: string
  /** Nome de usuário da conta que informou. */
  username: string
}

export type ItemEmprestimo = {
  id: string
  conta_id: string
  /** RN79/RN80 — categoria e versão da foto para os cartões do Início. */
  objeto: { id: string; nome: string; categoria?: string; foto_atualizada_em?: string | null }
  /** RN142: `nome` = nome exibido; `nome_cadastrado` = o que o dono digitou; `nome_completo` = da conta ligada (ou null). */
  contato: { id: string | null; nome: string; nome_cadastrado?: string | null; nome_completo?: string | null }
  data_emprestimo: string
  prazo_dias: number
  data_limite: string
  vencimento_efetivo: string | null
  /** Ativo, Atrasado, Devolvido, Não devolvido ou Cancelado */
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
  /** Instante (ISO) do cancelamento; null se não cancelado. */
  cancelado_em: string | null
  acoes: {
    renovar: boolean
    registrar_devolucao: boolean
    registrar_nao_devolucao: boolean
    editar_observacao: boolean
    cancelar: boolean
    /** Há devolução informada por quem pegou emprestado: confirmar (abre a devolução preenchida) ou recusar. */
    confirmar_devolucao?: boolean
    recusar_aviso?: boolean
  }
  aviso_renovacao: string | null
  /** Devolução informada por quem pegou emprestado (conta ligada ao contato), aguardando confirmação. */
  aviso_devolucao?: AvisoDevolucaoDono | null
  /** A devolução registrada tem foto (GET /emprestimos/{id}/foto-devolucao). */
  tem_foto_devolucao?: boolean
  confirmacao_cancelamento: string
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
