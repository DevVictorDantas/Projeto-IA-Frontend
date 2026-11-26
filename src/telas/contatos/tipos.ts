/** Item de `GET /contatos` (e resposta de POST/PUT/GET `/contatos/{id}`). */
export type ContatoItem = {
  id: string
  conta_id: string
  nome: string
  telefone: string | null
  email: string | null
  observacao: string | null
  emprestimos_em_aberto: number
  /** Pronto para exibir: "Nenhum empréstimo em aberto", "1 empréstimo em aberto"... */
  emprestimos_em_aberto_texto: string
  emprestimos_encerrados: number
  /** RN20: tem empréstimo atrasado. */
  tem_atraso: boolean
  /** Texto da confirmação de exclusão (HU07, LGPD). */
  aviso_exclusao: string
}

export type ListaContatos = { itens: ContatoItem[]; mensagem: string | null }
