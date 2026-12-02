// Formatos da vitrine da comunidade e dos pedidos "Quero pegar" (contrato em docs/superpowers/specs/2026-12-02-...).

export type SituacaoObjeto = 'Disponível' | 'Emprestado' | 'Extraviado'
export const SITUACOES_OBJETO: SituacaoObjeto[] = ['Disponível', 'Emprestado', 'Extraviado']

export type SituacaoPedido = 'Pendente' | 'Aprovado' | 'Recusado' | 'Cancelado'

/** Classe da etiqueta da situação do pedido (o texto vem junto, seção 10). */
export function classeTagPedido(s: SituacaoPedido): string {
  return { Pendente: 'pedido-pendente', Aprovado: 'pedido-aprovado', Recusado: 'pedido-recusado', Cancelado: 'cancelado' }[s]
}

export type ObjetoDoPedido = {
  id: string
  nome: string
  categoria: string
  foto_atualizada_em: string | null
  status: SituacaoObjeto
  volta_ate: string | null
}

export type ItemVitrine = {
  id: string
  nome: string
  categoria: string
  estado_conservacao: string
  observacao: string | null
  foto_atualizada_em: string | null
  dono: { conta_id: string; username: string }
  seu: boolean
  status: SituacaoObjeto
  volta_ate: string | null
  atrasado: boolean
  meu_pedido: { id: string; situacao: SituacaoPedido; pedido_em: string } | null
  pode_pedir: boolean
}

export type ListaVitrine = { itens: ItemVitrine[]; mensagem: string | null; categorias: string[] }

export type PedidoMeu = {
  id: string
  situacao: SituacaoPedido
  pedido_em: string
  respondido_em: string | null
  objeto: ObjetoDoPedido
  dono: { username: string }
}

export type PedidoRecebido = {
  id: string
  situacao: SituacaoPedido
  pedido_em: string
  respondido_em: string | null
  solicitante: { username: string }
  objeto: ObjetoDoPedido
}
