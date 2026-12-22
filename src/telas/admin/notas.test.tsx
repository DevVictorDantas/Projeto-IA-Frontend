// Frase de ajuda no topo das telas de administração (avaliação de usabilidade de 22/12).
import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CONTA_ADMIN, PARTICIPACOES_ADMIN, apiFalsa, montarLogado } from '../../test/apiFalsa'

afterEach(() => vi.unstubAllGlobals())

describe('telas de administração: frase de ajuda no topo', () => {
  it.each([
    ['/membros', 'Membros', 'Aprove ou recuse quem pediu para entrar, troque o papel (administrador ou membro) e suspenda quem não deve mais participar'],
    ['/permissoes', 'Permissões', 'Nas telas de dados, o administrador escolhe um membro em Trabalhando na conta e age em nome dele.'],
    ['/comunidades', 'Comunidades', 'Crie comunidades e indique quem administra cada uma. Desativar uma comunidade impede o uso, mas guarda os dados.'],
    ['/contas', 'Contas', 'Todas as contas da plataforma. Desativar impede a entrada sem apagar o histórico'],
  ])('%s', async (caminho, titulo, frase) => {
    apiFalsa({ 'GET /participacoes': { corpo: PARTICIPACOES_ADMIN } })
    montarLogado(caminho, CONTA_ADMIN)
    await screen.findByRole('heading', { level: 1, name: titulo })
    const nota = [...document.querySelectorAll('main .nota')].find(n => n.textContent?.includes(frase))
    expect(nota).toBeDefined()
  })
})
