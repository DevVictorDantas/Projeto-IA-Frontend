// RN79 — foto do objeto na janela de novo/editar objeto e no detalhe.
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiFalsa, montarLogado, type Pedido } from '../../test/apiFalsa'
import { limparFotos } from '../../util/fotos'

const obj = (id: string, nome: string, foto: string | null = null) => ({
  id, nome, categoria: 'Livro', estado_conservacao: 'Bom', status: 'Disponível', status_texto: 'Disponível',
  atrasado: false, conta_id: 'c-dono', emprestimo_aberto_id: null, foto_atualizada_em: foto,
})
const LISTA = (itens: unknown[]) => ({ corpo: { itens, mensagem: null, categorias: ['Livro', 'CD'] } })
const foto = (nome = 'foto.jpg', tipo = 'image/jpeg', tamanho = 10) => new File([new Uint8Array(tamanho)], nome, { type: tipo })

async function preencherNovo() {
  await userEvent.click(await screen.findByRole('button', { name: 'Novo objeto' }))
  const janela = screen.getByRole('dialog', { name: 'Novo objeto' })
  await userEvent.type(within(janela).getByLabelText('Nome'), 'Dom Casmurro')
  await userEvent.selectOptions(within(janela).getByLabelText('Categoria'), 'Livro')
  await userEvent.selectOptions(within(janela).getByLabelText('Estado de conservação'), 'Bom')
  return janela
}

describe('Foto do objeto (RN79)', () => {
  beforeEach(() => limparFotos())
  afterEach(() => vi.unstubAllGlobals())

  it('novo objeto com foto: cadastra o objeto e depois envia a foto em multipart', async () => {
    const pedidos = apiFalsa({
      'GET /objetos': LISTA([]),
      'POST /objetos': { status: 201, corpo: obj('o9', 'Dom Casmurro') },
      'PUT /objetos/o9/foto': { corpo: obj('o9', 'Dom Casmurro', 'v1') },
    })
    montarLogado('/objetos')
    const janela = await preencherNovo()
    await userEvent.upload(within(janela).getByLabelText(/Foto \(opcional\)/), foto())
    expect(within(janela).getByRole('img', { name: 'Prévia da foto' })).toHaveAttribute('src', expect.stringMatching(/^blob:/))
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    const envio = pedidos.find(p => p.metodo === 'PUT' && p.caminho === '/objetos/o9/foto') as Pedido
    expect(envio.corpo).toBeInstanceOf(FormData)
    expect(((envio.corpo as FormData).get('foto') as File).name).toBe('foto.jpg')
    const ordem = pedidos.filter(p => p.metodo !== 'GET').map(p => `${p.metodo} ${p.caminho}`)
    expect(ordem).toEqual(['POST /objetos', 'PUT /objetos/o9/foto'])
  })

  it('sem foto, não envia nada além do objeto', async () => {
    const pedidos = apiFalsa({ 'GET /objetos': LISTA([]), 'POST /objetos': { status: 201, corpo: obj('o9', 'Dom Casmurro') } })
    montarLogado('/objetos')
    const janela = await preencherNovo()
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(pedidos.filter(p => p.metodo !== 'GET').map(p => p.caminho)).toEqual(['/objetos'])
  })

  it('foto acima de 5 MB ou de outro tipo é recusada na tela, e nada é salvo', async () => {
    const pedidos = apiFalsa({ 'GET /objetos': LISTA([]) })
    montarLogado('/objetos')
    const janela = await preencherNovo()
    const campo = within(janela).getByLabelText(/Foto \(opcional\)/)
    await userEvent.upload(campo, foto('grande.jpg', 'image/jpeg', 5 * 1024 * 1024 + 1))
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    expect(await within(janela).findByText('A foto deve ter até 5 MB')).toBeInTheDocument()
    await userEvent.upload(campo, foto('anim.gif', 'image/gif'), { applyAccept: false })
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    expect(await within(janela).findByText('A foto deve ser uma imagem JPEG, PNG ou WebP')).toBeInTheDocument()
    expect(pedidos.filter(p => p.metodo !== 'GET')).toEqual([])
  })

  it('foto recusada pela API: mostra o erro, recarrega a lista e, ao tentar de novo, não duplica o objeto', async () => {
    let tentativas = 0
    const pedidos = apiFalsa({
      'GET /objetos': LISTA([]),
      'POST /objetos': { status: 201, corpo: obj('o9', 'Dom Casmurro') },
      'PUT /objetos/o9': { corpo: obj('o9', 'Dom Casmurro') },
      'PUT /objetos/o9/foto': () => (++tentativas === 1
        ? { status: 422, corpo: { detail: 'A foto deve ser uma imagem JPEG, PNG ou WebP', erros: ['A foto deve ser uma imagem JPEG, PNG ou WebP'] } }
        : { corpo: obj('o9', 'Dom Casmurro', 'v1') }),
    })
    montarLogado('/objetos')
    const janela = await preencherNovo()
    await userEvent.upload(within(janela).getByLabelText(/Foto \(opcional\)/), foto('falsa.jpg'))
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    expect(await within(janela).findByText('A foto deve ser uma imagem JPEG, PNG ou WebP')).toBeInTheDocument()
    expect(within(janela).getByText('O objeto foi salvo sem a foto. Escolha outra foto ou cancele.')).toBeInTheDocument()
    expect(pedidos.filter(p => p.metodo === 'GET' && p.caminho === '/objetos').length).toBeGreaterThanOrEqual(2)
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(pedidos.filter(p => p.metodo === 'POST')).toHaveLength(1)
  })

  it('sem permissão de editar, a foto é recusada e a mensagem não manda escolher outra foto', async () => {
    apiFalsa({
      'GET /objetos': LISTA([]),
      'POST /objetos': { status: 201, corpo: obj('o9', 'Dom Casmurro') },
      'PUT /objetos/o9/foto': { status: 403, corpo: { detail: 'Você não tem permissão para esta ação' } },
    })
    montarLogado('/objetos')
    const janela = await preencherNovo()
    await userEvent.upload(within(janela).getByLabelText(/Foto \(opcional\)/), foto())
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    expect(await within(janela).findByText('Você não tem permissão para esta ação')).toBeInTheDocument()
    expect(within(janela).getByText('O objeto foi salvo sem a foto.')).toBeInTheDocument()
    expect(within(janela).queryByText(/Escolha outra foto/)).toBeNull()
  })

  it('editar objeto com foto: mostra a foto atual e "Remover foto" envia DELETE ao salvar', async () => {
    const pedidos = apiFalsa({
      'GET /objetos': LISTA([obj('o1', 'Abbey Road', 'v1')]),
      'GET /objetos/o1/foto': { imagem: 'webp' },
      'PUT /objetos/o1': { corpo: obj('o1', 'Abbey Road', 'v1') },
      'DELETE /objetos/o1/foto': { status: 204 },
    })
    montarLogado('/objetos')
    // A lista abre em grade: cada objeto é um cartão (li).
    const linha = (await screen.findByRole('link', { name: 'Abbey Road' })).closest('li')!
    await userEvent.click(within(linha).getByRole('button', { name: 'Editar Abbey Road' }))
    const janela = screen.getByRole('dialog', { name: 'Editar objeto' })
    expect(await within(janela).findByRole('img', { name: 'Foto de Abbey Road' })).toBeInTheDocument()
    await userEvent.click(within(janela).getByRole('button', { name: 'Remover foto' }))
    expect(within(janela).queryByRole('img', { name: 'Foto de Abbey Road' })).toBeNull()
    expect(within(janela).getByText('A foto será removida ao salvar.')).toBeInTheDocument()
    await userEvent.click(within(janela).getByRole('button', { name: 'Salvar' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(pedidos.filter(p => p.metodo !== 'GET').map(p => `${p.metodo} ${p.caminho}`)).toEqual(['PUT /objetos/o1', 'DELETE /objetos/o1/foto'])
  })

  it('o detalhe do objeto mostra a foto', async () => {
    apiFalsa({
      'GET /objetos/o1': { corpo: obj('o1', 'Dom Casmurro', 'v1') },
      'GET /objetos/o1/historico': { corpo: { objeto: { id: 'o1', nome: 'Dom Casmurro' }, itens: [], mensagem: 'Este objeto ainda não foi emprestado' } },
      'GET /objetos/o1/foto': { imagem: 'webp' },
    })
    montarLogado('/objetos/o1')
    expect(await screen.findByRole('img', { name: 'Foto de Dom Casmurro' })).toBeInTheDocument()
  })
})
