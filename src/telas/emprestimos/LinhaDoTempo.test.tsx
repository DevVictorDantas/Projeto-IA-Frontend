import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ATRASADO, DEVOLVIDO, detalhe } from './exemplos'
import { LinhaDoTempo } from './LinhaDoTempo'
import { dataCurta, progressoPrazo } from './prazo'

function etapas() {
  return within(screen.getByRole('list')).getAllByRole('listitem')
}

describe('linha do tempo do empréstimo', () => {
  it('vigente: barra com os dias que faltam (verde) e devolução ainda por vir', () => {
    // emprestado em 02/11, limite 17/11 (15 dias), hoje 10/11
    render(<LinhaDoTempo emprestimo={detalhe()} hoje="2026-11-10" />)
    const barra = screen.getByRole('progressbar', { name: 'Dias do prazo' })
    expect(barra).toHaveAttribute('max', '15')
    expect(barra).toHaveAttribute('value', '8')
    expect(barra).toHaveAttribute('aria-valuetext', 'Faltam 7 dias (8 de 15 dias do prazo)')
    expect(screen.getByText('Faltam 7 dias')).toBeInTheDocument()
    expect(barra.closest('.barra-prazo')).toHaveClass('tom-verde')
    const lista = etapas()
    expect(lista.map(li => li.querySelector('strong')!.textContent)).toEqual(['Emprestado', 'Data limite', 'Devolução'])
    expect(lista[0]).toHaveTextContent('2 nov 2026')
    expect(lista[1]).toHaveTextContent('17 nov 2026')
    expect(lista[1]).toHaveClass('etapa-atual')
    expect(lista[2]).toHaveTextContent('Aguardando Ana Souza devolver')
  })

  it('vigente perto do vencimento fica âmbar (RN45)', () => {
    expect(progressoPrazo(detalhe(), '2026-11-16')).toMatchObject({ tom: 'ambar', texto: 'Falta 1 dia' })
    expect(progressoPrazo(detalhe(), '2026-11-17')).toMatchObject({ tom: 'ambar', texto: 'Vence hoje', decorridos: 15 })
    expect(progressoPrazo(detalhe(), '2026-11-05')).toMatchObject({ tom: 'verde', texto: 'Faltam 12 dias' })
  })

  it('vigente na tolerância (RN28): âmbar, sem atraso até o vencimento efetivo', () => {
    const e = detalhe({ data_limite: '2026-11-14', vencimento_efetivo: '2026-11-17' })
    expect(progressoPrazo(e, '2026-11-15')).toMatchObject({ tom: 'ambar', texto: 'Prazo vencido — sem atraso até 17 nov 2026' })
  })

  it('atrasado: barra cheia em vermelho com os dias de atraso desde o vencimento efetivo', () => {
    const e = { ...ATRASADO, vencimento_efetivo: '2026-11-06', renovacoes: [] }
    render(<LinhaDoTempo emprestimo={e} hoje="2026-11-09" />)
    const barra = screen.getByRole('progressbar')
    expect(barra).toHaveAttribute('value', barra.getAttribute('max')!)
    expect(screen.getByText('3 dias de atraso')).toBeInTheDocument()
    expect(barra.closest('.barra-prazo')).toHaveClass('tom-vermelho')
    expect(etapas()[1]).toHaveClass('etapa-alerta')
    expect(progressoPrazo(e, '2026-11-07')!.texto).toBe('1 dia de atraso')
  })

  it('renovações entram entre o empréstimo e a data limite, em ordem', () => {
    const e = detalhe({
      prazo_dias: 8,
      renovacoes: [
        { data_renovacao: '2026-11-12', dias_adicionais: 3, data_limite_anterior: '2026-11-14', data_limite_nova: '2026-11-17' },
        { data_renovacao: '2026-11-08', dias_adicionais: 4, data_limite_anterior: '2026-11-10', data_limite_nova: '2026-11-14' },
      ],
    })
    render(<LinhaDoTempo emprestimo={e} hoje="2026-11-13" />)
    const lista = etapas()
    expect(lista.map(li => li.querySelector('strong')!.textContent)).toEqual([
      'Emprestado', 'Renovado (+4 dias)', 'Renovado (+3 dias)', 'Data limite', 'Devolução',
    ])
    expect(lista[1]).toHaveTextContent('Data limite: de 10 nov 2026 para 14 nov 2026')
    expect(lista[3]).toHaveTextContent('Prazo original de 8 dias, renovado')
  })

  it('devolvido: sem barra, com a data, quem devolveu e o atraso', () => {
    render(<LinhaDoTempo emprestimo={{ ...DEVOLVIDO, renovacoes: [] }} hoje="2026-11-25" />)
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    const fim = etapas().at(-1)!
    expect(fim).toHaveTextContent('Devolvido')
    expect(fim).toHaveTextContent('19 nov 2026')
    expect(fim).toHaveTextContent('Por Ana Souza · estado no retorno: Regular')
    expect(fim).toHaveTextContent('Entregue com 1 dia de atraso')
    expect(fim).toHaveClass('etapa-feito')
  })

  it('cancelado: sem barra, data limite riscada e o dia do cancelamento (Brasília)', () => {
    const e = detalhe({
      situacao: 'Cancelado', situacao_filtro: 'Cancelado', cancelado_em: '2026-11-06T01:30:00Z', texto_prazo: null, vencimento_efetivo: null,
    })
    render(<LinhaDoTempo emprestimo={e} hoje="2026-11-10" />)
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    const lista = etapas()
    expect(lista[1]).toHaveClass('etapa-inativo')
    expect(lista.at(-1)).toHaveTextContent('Cancelado')
    // 01:30 UTC de 06/11 ainda é 05/11 em Brasília (RN22)
    expect(lista.at(-1)!.querySelector('time')).toHaveAttribute('dateTime', '2026-11-05')
    expect(lista.at(-1)).toHaveTextContent('5 nov 2026')
  })

  it('formata as datas da linha do tempo', () => {
    expect(dataCurta('2026-01-09')).toBe('9 jan 2026')
    expect(dataCurta(null)).toBe('')
  })
})
