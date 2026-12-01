// Dados de exemplo para os testes da área "Peguei emprestado" (mesmo formato da API).
import type { ItemPegueiEmprestado, ListaPegueiEmprestado } from './tipos'

export function pegado(mudancas: Partial<ItemPegueiEmprestado> = {}): ItemPegueiEmprestado {
  return {
    id: 'p1',
    objeto: { nome: 'Furadeira', categoria: 'Ferramentas', foto_atualizada_em: null, observacao: 'Bivolt, com maleta' },
    dono: { username: 'victor', email: 'victor@exemplo.com' },
    data_emprestimo: '2026-11-20',
    data_limite: '2026-12-05',
    situacao: 'Ativo',
    texto_prazo: 'faltam 4 dias',
    texto_lista: '05/12/2026 — faltam 4 dias',
    estado_saida: 'Bom',
    estado_retorno: null,
    data_devolucao: null,
    dias_atraso_devolucao: null,
    observacao: 'Usar só na reforma',
    justificativa_devolucao: null,
    motivo_nao_devolucao: null,
    renovacoes: [],
    aviso_devolucao: null,
    aviso_recusado_em: null,
    aviso_recusado_informado_em: null,
    tem_foto_devolucao: false,
    pode_informar_devolucao: true,
    ...mudancas,
  }
}

export const DEVOLVIDO = pegado({
  id: 'p2',
  objeto: { nome: 'Catan', categoria: 'Jogo de tabuleiro', foto_atualizada_em: null, observacao: null },
  dono: { username: 'carla', email: 'carla@exemplo.com' },
  data_emprestimo: '2026-10-01',
  data_limite: '2026-10-15',
  situacao: 'Devolvido',
  texto_prazo: null,
  texto_lista: '15/10/2026 — devolvido em 16/10/2026, com atraso de 1 dia',
  estado_retorno: 'Bom',
  data_devolucao: '2026-10-16',
  dias_atraso_devolucao: 1,
  observacao: null,
  renovacoes: [{ texto: '10/10/2026: +5 (10/10/2026 → 15/10/2026)' }],
  tem_foto_devolucao: true,
  pode_informar_devolucao: false,
})

export function lista(mudancas: Partial<ListaPegueiEmprestado> = {}): ListaPegueiEmprestado {
  return {
    em_aberto: { itens: [pegado()], mensagem: null },
    historico: { itens: [DEVOLVIDO], mensagem: null },
    ligacoes: 2,
    mensagem_sem_ligacao: null,
    ...mudancas,
  }
}

export const SEM_LIGACAO = lista({
  em_aberto: { itens: [], mensagem: 'Nenhum empréstimo em aberto' },
  historico: { itens: [], mensagem: 'Nenhum empréstimo encerrado' },
  ligacoes: 0,
  mensagem_sem_ligacao: 'Você ainda não tem empréstimos ligados à sua conta. Peça ao dono o código do convite.',
})
