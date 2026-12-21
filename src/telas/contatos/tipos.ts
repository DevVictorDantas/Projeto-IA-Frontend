/** Item de `GET /contatos` (e resposta de POST/PUT/GET `/contatos/{id}`). */
export type ContatoItem = {
  id: string
  conta_id: string
  /** Nome exibido (RN142): com conta ligada que tem nome completo, o apelido efetivo dela; senão, o nome do dono. */
  nome: string
  /** Nome digitado pelo dono (valor do campo ao editar); a API sempre manda, mas pode faltar em respostas antigas. */
  nome_cadastrado?: string
  /** Nome completo da conta ligada; null = não ligado ou conta sem nome completo. */
  nome_completo?: string | null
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
  /** A pessoa usou o convite: tem conta ligada a este contato. */
  usa_o_sistema: boolean
  /** Só para o administrador: nome de usuário da conta ligada ao contato (o dono recebe null). */
  conta_ligada?: string | null
  /** Convite vigente (ainda não usado nem vencido); null = nenhum. */
  convite: { codigo: string; expira_em: string } | null
  /** O dono quer avisar este contato pelo WhatsApp (com conta ligada, vale a escolha da conta). */
  avisar_whatsapp?: boolean
  /** O número respondeu SAIR: não recebe avisos e o dono não pode religar. */
  whatsapp_descadastrado?: boolean
}

/** Resposta de `POST /contatos/{id}/convite`: o código novo e o texto pronto para mandar ao amigo. */
export type Convite = { codigo: string; expira_em: string; texto?: string }

export type ListaContatos = { itens: ContatoItem[]; mensagem: string | null }
