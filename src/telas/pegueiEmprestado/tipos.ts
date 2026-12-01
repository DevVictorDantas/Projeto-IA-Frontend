// Formatos de `GET /peguei-emprestado` e `GET /peguei-emprestado/{id}` (área de quem pegou emprestado).
// Sem dados do contato nem `acoes` do dono: só o que a pessoa pode ver.

/** Devolução informada por quem pegou emprestado, aguardando o dono confirmar. */
export type AvisoDevolucao = { data_devolucao: string; comentario: string | null; informado_em: string }

export type ItemPegueiEmprestado = {
  id: string
  objeto: { nome: string; categoria: string; foto_atualizada_em: string | null; observacao: string | null }
  dono: { username: string; email: string }
  data_emprestimo: string
  data_limite: string
  /** Ativo, Atrasado, Devolvido ou Não devolvido (como no empréstimo do dono). */
  situacao: string
  texto_prazo: string | null
  texto_lista: string
  estado_saida: string
  estado_retorno: string | null
  data_devolucao: string | null
  dias_atraso_devolucao: number | null
  observacao: string | null
  justificativa_devolucao: string | null
  motivo_nao_devolucao: string | null
  renovacoes: { texto: string }[]
  aviso_devolucao: AvisoDevolucao | null
  /** Quando o dono recusou o último aviso (some com um aviso novo ou com o encerramento). */
  aviso_recusado_em: string | null
  /** Quando o aviso recusado tinha sido informado (a frase da recusa usa esta data). */
  aviso_recusado_informado_em?: string | null
  tem_foto_devolucao: boolean
  pode_informar_devolucao: boolean
}

type Secao = { itens: ItemPegueiEmprestado[]; mensagem: string | null }

export type ListaPegueiEmprestado = {
  em_aberto: Secao
  historico: Secao
  /** Quantos contatos (de um ou mais donos) estão ligados à conta. */
  ligacoes: number
  /** Sem nenhuma ligação: "Você ainda não tem empréstimos ligados à sua conta. Peça ao dono o código do convite." */
  mensagem_sem_ligacao: string | null
}
