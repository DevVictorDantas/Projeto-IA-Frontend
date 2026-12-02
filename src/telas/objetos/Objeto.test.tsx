import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CONTA_ADMIN, PARTICIPACOES_ADMIN, apiFalsa, montarLogado } from '../../test/apiFalsa'
import { OPCOES, detalhe, item } from '../emprestimos/exemplos'

const OBJETO = {
  id: 'o1', conta_id: 'c-dono', nome: 'Dom Casmurro', categoria: 'Livro', estado_conservacao: 'Bom',
  status: 'Disponível', status_texto: 'Disponível', atrasado: false, emprestimo_aberto_id: null,
}

const DEVOLVIDO = {
  id: 'e1', contato: 'Ana Souza', data_emprestimo: '2026-10-01', data_limite: '2026-10-31', data_encerramento: '2026-11-04',
  situacao: 'Devolvido', tempo_emprestado: 34, houve_atraso: 'Sim, 1 dia', estado_saida: 'Bom', estado_retorno: 'Regular',
  solicitada_pelo_dono: true, observacao: 'Capa solta', justificativa_devolucao: 'Preciso para uma aula', motivo_nao_devolucao: null,
  aberto: false,
  renovacoes: [{ data_renovacao: '2026-10-15', dias_adicionais: 15, data_limite_anterior: '2026-10-16', data_limite_nova: '2026-10-31', texto: '15/10/2026: +15 (16/10/2026 → 31/10/2026)' }],
}

const PERDIDO = {
  id: 'e0', contato: 'Contato removido', data_emprestimo: '2026-01-10', data_limite: '2026-01-20', data_encerramento: '2026-01-20',
  situacao: 'Não devolvido', tempo_emprestado: 10, houve_atraso: 'Não devolvido', estado_saida: 'Bom', estado_retorno: null,
  solicitada_pelo_dono: null, observacao: 'Texto removido junto com o contato', justificativa_devolucao: null,
  motivo_nao_devolucao: 'Perdeu na mudança', aberto: false, renovacoes: [],
}

const CANCELADO = {
  ...DEVOLVIDO, id: 'e8', contato: 'Bia Costa', situacao: 'Cancelado', cancelado_em: '2026-11-05T15:00:00-03:00',
  data_encerramento: null, aberto: false, houve_atraso: 'Não', estado_retorno: null, renovacoes: [],
}

function rotas(extra = {}, objeto = OBJETO, itens: unknown[] = [DEVOLVIDO, PERDIDO]) {
  return {
    'GET /objetos/o1': { corpo: objeto },
    'GET /objetos/o1/historico': {
      corpo: { objeto: { id: 'o1', nome: objeto.nome }, itens, mensagem: itens.length ? null : 'Este objeto ainda não foi emprestado' },
    },
    ...extra,
  }
}

describe('Detalhe e histórico do objeto (HU14)', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('mostra os dados do objeto e o histórico com os campos da RN51', async () => {
    apiFalsa(rotas())
    montarLogado('/objetos/o1')
    expect(await screen.findByRole('heading', { level: 1, name: 'Dom Casmurro' })).toBeInTheDocument()
    const ana = (await screen.findByRole('heading', { level: 3, name: 'Ana Souza' })).closest('li')!
    await userEvent.click(within(ana).getByRole('button', { name: 'Ana Souza' }))
    expect(ana).toHaveTextContent('01/10/2026')
    expect(ana).toHaveTextContent('31/10/2026')
    expect(ana).toHaveTextContent('Data de encerramento04/11/2026')
    expect(ana).toHaveTextContent('Tempo emprestado34 dias')
    expect(ana).toHaveTextContent('Houve atrasoSim, 1 dia')
    expect(ana).toHaveTextContent('Bom / Regular')
    expect(ana).toHaveTextContent('15/10/2026: +15 (16/10/2026 → 31/10/2026)')
    expect(ana).toHaveTextContent('Preciso para uma aula')
    expect(within(ana).getByText('Devolvido', { selector: '.tag' })).toBeInTheDocument()
    expect(within(ana).getByRole('link', { name: 'Abrir empréstimo' })).toHaveAttribute('href', '/emprestimos/e1')

    const perdido = screen.getByRole('heading', { level: 3, name: 'Contato removido' }).closest('li')!
    await userEvent.click(within(perdido).getByRole('button', { name: 'Contato removido' }))
    expect(perdido).toHaveTextContent('20/01/2026 (data em que deveria ter sido devolvido)')
    expect(perdido).toHaveTextContent('Motivo da não devoluçãoPerdeu na mudança')
    expect(perdido).toHaveTextContent('Texto removido junto com o contato')
    expect(perdido).toHaveTextContent('RenovaçõesNenhuma')
  })

  it('cada empréstimo do histórico começa compactado e amplia/compacta ao clicar', async () => {
    apiFalsa(rotas())
    montarLogado('/objetos/o1')
    const ana = (await screen.findByRole('heading', { level: 3, name: 'Ana Souza' })).closest('li')!
    const botao = within(ana).getByRole('button', { name: 'Ana Souza' })
    expect(botao).toHaveAttribute('aria-expanded', 'false')
    expect(ana).toHaveTextContent('01/10/2026 a 04/11/2026')  // resumo: período
    expect(within(ana).getByText('Devolvido', { selector: '.tag' })).toBeInTheDocument()
    expect(within(ana).getByRole('link', { name: 'Abrir empréstimo' })).toBeInTheDocument()
    expect(ana).not.toHaveTextContent('Tempo emprestado')
    await userEvent.click(botao)
    expect(botao).toHaveAttribute('aria-expanded', 'true')
    expect(ana).toHaveTextContent('Tempo emprestado34 dias')
    await userEvent.click(botao)
    expect(ana).not.toHaveTextContent('Tempo emprestado')
  })

  it('mostra a observação do objeto', async () => {
    apiFalsa(rotas({}, { ...OBJETO, observacao: 'Capa dura, autografado' } as typeof OBJETO))
    montarLogado('/objetos/o1')
    await screen.findByRole('heading', { level: 1, name: 'Dom Casmurro' })
    expect(screen.getByText('Capa dura, autografado').closest('dd')?.previousElementSibling).toHaveTextContent('Observação')
  })

  it('histórico mostra a foto da devolução quando houver', async () => {
    const pedidos = apiFalsa(rotas({ 'GET /emprestimos/e1/foto-devolucao': { imagem: 'webp' } }, OBJETO, [{ ...DEVOLVIDO, tem_foto_devolucao: true }]))
    montarLogado('/objetos/o1')
    const ana = (await screen.findByRole('heading', { level: 3, name: 'Ana Souza' })).closest('li')!
    await userEvent.click(within(ana).getByRole('button', { name: 'Ana Souza' }))
    expect(await within(ana).findByRole('img', { name: 'Foto da devolução de Dom Casmurro' })).toBeInTheDocument()
    expect(pedidos.map(p => p.caminho)).toContain('/emprestimos/e1/foto-devolucao')
  })

  it('objeto nunca emprestado mostra a mensagem da espec', async () => {
    apiFalsa(rotas({}, OBJETO, []))
    montarLogado('/objetos/o1')
    expect(await screen.findByText('Este objeto ainda não foi emprestado')).toBeInTheDocument()
  })

  it('"Emprestar" só aparece para objeto disponível', async () => {
    apiFalsa(rotas())
    montarLogado('/objetos/o1')
    await userEvent.click(await screen.findByRole('button', { name: 'Emprestar' }))
    expect(screen.getByRole('dialog', { name: 'Novo empréstimo' })).toBeInTheDocument()
  })

  it('"Emprestar" registra e abre a página do empréstimo criado com o aviso', async () => {
    apiFalsa(rotas({
      'GET /emprestimos/opcoes': { corpo: OPCOES },
      'GET /emprestimos/previa': { corpo: { data_limite: null, texto: null } },
      'POST /emprestimos': { status: 201, corpo: item({ id: 'e9' }) },
      'GET /emprestimos/e9': { corpo: detalhe({ id: 'e9' }) },
    }))
    montarLogado('/objetos/o1')
    await userEvent.click(await screen.findByRole('button', { name: 'Emprestar' }))
    const janela = screen.getByRole('dialog', { name: 'Novo empréstimo' })
    await userEvent.click(within(janela).getByRole('button', { name: 'Registrar empréstimo' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Dom Casmurro com Ana Souza' })).toBeInTheDocument()
    expect(screen.getByText('Empréstimo de Dom Casmurro para Ana Souza registrado.')).toBeInTheDocument()
  })

  it('objeto emprestado não tem "Emprestar"', async () => {
    apiFalsa(rotas({}, { ...OBJETO, status: 'Emprestado', status_texto: 'Emprestado — com Ana Souza até 17/11/2026' }))
    montarLogado('/objetos/o1')
    expect(await screen.findByText('Emprestado — com Ana Souza até 17/11/2026')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Emprestar' })).not.toBeInTheDocument()
  })

  it('objeto de outra conta ou inexistente mostra "Objeto não encontrado"', async () => {
    apiFalsa({
      'GET /objetos/o1': { status: 404, corpo: { detail: 'Objeto não encontrado', erros: ['Objeto não encontrado'] } },
      'GET /objetos/o1/historico': { status: 404, corpo: { detail: 'Objeto não encontrado', erros: ['Objeto não encontrado'] } },
    })
    montarLogado('/objetos/o1')
    expect(await screen.findByText('Objeto não encontrado')).toBeInTheDocument()
    expect(screen.getByText('Meus objetos', { selector: '.voltar a' })).toHaveAttribute('href', '/objetos')
  })

  it('excluir volta para a lista de objetos', async () => {
    const pedidos = apiFalsa(rotas({
      'DELETE /objetos/o1': { status: 204 },
      'GET /objetos': { corpo: { itens: [], mensagem: 'Nenhum objeto cadastrado', categorias: [] } },
    }))
    montarLogado('/objetos/o1')
    await userEvent.click(await screen.findByRole('button', { name: 'Excluir' }))
    await userEvent.click(within(screen.getByRole('dialog', { name: 'Excluir objeto' })).getByRole('button', { name: 'Excluir' }))
    expect(await screen.findByText('Nenhum objeto cadastrado')).toBeInTheDocument()
    expect(pedidos.some(p => p.metodo === 'DELETE' && p.caminho === '/objetos/o1')).toBe(true)
  })

  it('editar recarrega o detalhe', async () => {
    const pedidos = apiFalsa(rotas({ 'PUT /objetos/o1': { corpo: OBJETO } }))
    montarLogado('/objetos/o1')
    await userEvent.click(await screen.findByRole('button', { name: 'Editar' }))
    expect(screen.getByLabelText('Categoria')).toHaveValue('Livro')
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))
    await waitFor(() => expect(pedidos.filter(p => p.caminho === '/objetos/o1' && p.metodo === 'GET')).toHaveLength(2))
  })

  it('administrador consulta o objeto na conta escolhida (RN72)', async () => {
    const pedidos = apiFalsa(rotas({ 'GET /participacoes': { corpo: PARTICIPACOES_ADMIN } }))
    montarLogado('/objetos/o1', CONTA_ADMIN)
    await screen.findByRole('heading', { level: 1, name: 'Dom Casmurro' })
    await waitFor(() => expect(pedidos.filter(p => p.caminho.startsWith('/objetos/o1')).every(p => p.query.get('conta') === 'c-admin')).toBe(true))
  })

  it('histórico: empréstimo cancelado mostra a tag e a data do cancelamento', async () => {
    apiFalsa(rotas({}, OBJETO, [CANCELADO]))
    montarLogado('/objetos/o1')
    expect(await screen.findByText('Cancelado', { selector: '.tag' })).toBeInTheDocument()
    expect(screen.getByText(/Cancelado em 05\/11\/2026/)).toBeInTheDocument()
  })

  it('histórico em linha do tempo: marcador pela situação e avatar do contato', async () => {
    apiFalsa(rotas({}, OBJETO, [DEVOLVIDO, PERDIDO, CANCELADO]))
    montarLogado('/objetos/o1')
    const lista = (await screen.findByRole('heading', { level: 3, name: 'Ana Souza' })).closest('ul')!
    expect(lista).toHaveClass('linha-do-tempo')
    const itens = within(lista).getAllByRole('listitem')
    expect(itens.map(li => li.className)).toEqual([
      expect.stringContaining('marca-devolvido'),
      expect.stringContaining('marca-nao-devolvido'),
      expect.stringContaining('marca-cancelado'),
    ])
    expect(itens[0].querySelector('.avatar')).toHaveTextContent('AS')
    expect(screen.getByRole('region', { name: 'Histórico' })).toBeInTheDocument()
  })
})
