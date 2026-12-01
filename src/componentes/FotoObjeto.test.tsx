import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { guardarSessao } from '../api/cliente'
import { limparFotos } from '../util/fotos'
import { FotoObjeto } from './FotoObjeto'

const fetchFalso = vi.fn<typeof fetch>()
const webp = () => new Response('webp', { status: 200, headers: { 'Content-Type': 'image/webp' } })

describe('FotoObjeto (RN79)', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', fetchFalso)
    guardarSessao('token-teste', new Date(Date.now() + 3_600_000).toISOString())
    limparFotos()
  })
  afterEach(() => {
    fetchFalso.mockReset()
    vi.unstubAllGlobals()
  })

  it('sem foto não faz pedido e mostra o quadro com o ícone da categoria', () => {
    const { container } = render(<FotoObjeto objeto={{ id: 'o1', nome: 'Dom Casmurro', categoria: 'Livro', foto_atualizada_em: null }} />)
    expect(fetchFalso).not.toHaveBeenCalled()
    expect(screen.queryByRole('img', { name: 'Foto de Dom Casmurro' })).toBeNull()
    expect(container.querySelector('.foto-objeto.sem-foto svg')).not.toBeNull()
  })

  it('com foto busca a imagem com o token e mostra o img com alt', async () => {
    fetchFalso.mockResolvedValue(webp())
    render(<FotoObjeto objeto={{ id: 'o1', nome: 'Dom Casmurro', categoria: 'Livro', foto_atualizada_em: '2026-12-01T10:00:00Z' }} />)
    const img = await screen.findByRole('img', { name: 'Foto de Dom Casmurro' })
    expect(img.getAttribute('src')).toMatch(/^blob:/)
    const [url, init] = fetchFalso.mock.calls[0]
    expect(String(url)).toMatch(/\/objetos\/o1\/foto$/)
    expect(new Headers(init?.headers).get('Authorization')).toBe('Bearer token-teste')
  })

  it('a mesma versão em dois lugares faz um pedido só; versão nova busca de novo', async () => {
    fetchFalso.mockImplementation(async () => webp())
    const objeto = { id: 'o1', nome: 'Dom Casmurro', categoria: 'Livro', foto_atualizada_em: 'v1' }
    const { rerender } = render(<><FotoObjeto objeto={objeto} /><FotoObjeto objeto={objeto} /></>)
    expect(await screen.findAllByRole('img', { name: 'Foto de Dom Casmurro' })).toHaveLength(2)
    expect(fetchFalso).toHaveBeenCalledTimes(1)
    rerender(<FotoObjeto objeto={{ ...objeto, foto_atualizada_em: 'v2' }} />)
    await vi.waitFor(() => expect(fetchFalso).toHaveBeenCalledTimes(2))
  })

  it('foto que sumiu no servidor (404) mostra o quadro', async () => {
    fetchFalso.mockResolvedValue(new Response(JSON.stringify({ detail: 'Foto não encontrada' }), { status: 404 }))
    const { container } = render(<FotoObjeto objeto={{ id: 'o1', nome: 'Dom Casmurro', categoria: 'CD', foto_atualizada_em: 'v1' }} />)
    await vi.waitFor(() => expect(fetchFalso).toHaveBeenCalled())
    expect(screen.queryByRole('img', { name: 'Foto de Dom Casmurro' })).toBeNull()
    expect(container.querySelector('.foto-objeto.sem-foto')).not.toBeNull()
  })

  it('com caminho e alt próprios, busca a foto na rota dada e não mistura o cache com a do objeto', async () => {
    fetchFalso.mockImplementation(async () => webp())
    render(<>
      <FotoObjeto objeto={{ id: 'o1', nome: 'Dom Casmurro', foto_atualizada_em: 'v1' }} />
      <FotoObjeto objeto={{ id: 'dev:e1', nome: 'Dom Casmurro', foto_atualizada_em: 'v1' }} caminho="/emprestimos/e1/foto-devolucao" alt="Foto da devolução" />
    </>)
    expect(await screen.findByRole('img', { name: 'Foto da devolução' })).toBeInTheDocument()
    await vi.waitFor(() => expect(fetchFalso).toHaveBeenCalledTimes(2))
    expect(fetchFalso.mock.calls.map(([url]) => new URL(String(url)).pathname).sort()).toEqual(['/emprestimos/e1/foto-devolucao', '/objetos/o1/foto'])
  })
})
