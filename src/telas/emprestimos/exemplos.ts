// Dados de exemplo para os testes da área de empréstimos (mesmo formato da API).
import type { DetalheEmprestimo, ItemEmprestimo, OpcoesEmprestimo } from './tipos'

export function item(mudancas: Partial<ItemEmprestimo> = {}): ItemEmprestimo {
  return {
    id: 'e1',
    conta_id: 'c-dono',
    objeto: { id: 'o1', nome: 'Dom Casmurro', categoria: 'Livro', foto_atualizada_em: null },
    contato: { id: 'k1', nome: 'Ana Souza' },
    data_emprestimo: '2026-11-02',
    prazo_dias: 15,
    data_limite: '2026-11-17',
    vencimento_efetivo: '2026-11-17',
    situacao: 'Ativo',
    situacao_filtro: 'Vigente',
    texto_prazo: 'faltam 15 dias',
    texto_lista: '17/11/2026 — faltam 15 dias',
    estado_saida: 'Bom',
    estado_retorno: null,
    data_devolucao: null,
    dias_atraso_devolucao: null,
    solicitada_pelo_dono: false,
    data_prevista_devolucao: null,
    observacao: null,
    justificativa_devolucao: null,
    motivo_nao_devolucao: null,
    cancelado_em: null,
    acoes: {
      renovar: true, registrar_devolucao: true, registrar_nao_devolucao: true, editar_observacao: true, cancelar: true,
      confirmar_devolucao: false, recusar_aviso: false,
    },
    aviso_renovacao: null,
    aviso_devolucao: null,
    tem_foto_devolucao: false,
    confirmacao_cancelamento: 'Cancelar o empréstimo de Dom Casmurro para Ana Souza? Ele continua no histórico do objeto, marcado como cancelado, e deixa de contar para o status do objeto, os prazos e o painel.',
    ...mudancas,
  }
}

export const ATRASADO = item({
  id: 'e2',
  objeto: { id: 'o2', nome: 'Zelda', categoria: 'Video game', foto_atualizada_em: null },
  contato: { id: 'k2', nome: 'Bruno Lima' },
  data_limite: '2026-11-06',
  situacao: 'Atrasado',
  situacao_filtro: 'Atrasado',
  texto_prazo: 'Atrasado há 3 dias',
  texto_lista: '06/11/2026 — Atrasado há 3 dias',
  acoes: { renovar: false, registrar_devolucao: true, registrar_nao_devolucao: true, editar_observacao: true, cancelar: true },
  aviso_renovacao: 'Empréstimos atrasados não podem ser renovados',
})

export const DEVOLVIDO = item({
  id: 'e3',
  objeto: { id: 'o3', nome: 'Abbey Road', categoria: 'CD', foto_atualizada_em: null },
  situacao: 'Devolvido',
  situacao_filtro: 'Encerrado',
  texto_prazo: null,
  texto_lista: '17/11/2026 — devolvido em 19/11/2026, com atraso de 1 dia',
  estado_retorno: 'Regular',
  data_devolucao: '2026-11-19',
  dias_atraso_devolucao: 1,
  acoes: { renovar: false, registrar_devolucao: false, registrar_nao_devolucao: false, editar_observacao: false, cancelar: true },
})

export function detalhe(mudancas: Partial<DetalheEmprestimo> = {}): DetalheEmprestimo {
  return { ...item(), renovacoes: [], ...mudancas }
}

export const OPCOES: OpcoesEmprestimo = {
  hoje: '2026-11-02',
  objetos: [
    { id: 'o1', conta_id: 'c-dono', nome: 'Dom Casmurro', estado_conservacao: 'Bom' },
    { id: 'o4', conta_id: 'c-dono', nome: 'Catan', estado_conservacao: 'Ótimo' },
  ],
  mensagem_objetos: null,
  contatos: [
    { id: 'k1', conta_id: 'c-dono', nome: 'Ana Souza', bloqueado: false, mensagem: null },
    {
      id: 'k2', conta_id: 'c-dono', nome: 'Bruno Lima', bloqueado: true,
      mensagem: 'Bruno Lima tem empréstimo atrasado e não pode receber novos empréstimos',
    },
  ],
}

/** Empréstimo em aberto com devolução informada por quem pegou emprestado (aguardando o dono). */
export const COM_AVISO = item({
  aviso_devolucao: { data_devolucao: '2026-11-30', comentario: 'Deixei na portaria', informado_em: '2026-12-01T09:00:00-03:00', username: 'ana.souza' },
  acoes: {
    renovar: true, registrar_devolucao: true, registrar_nao_devolucao: true, editar_observacao: true, cancelar: true,
    confirmar_devolucao: true, recusar_aviso: true,
  },
})
