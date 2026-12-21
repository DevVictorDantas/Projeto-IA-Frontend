import { describe, expect, it } from 'vitest'
import { formatarCpf, mascararCpf } from './cpf'

describe('CPF (RN143)', () => {
  it('mascararCpf esconde os 3 primeiros e os 2 últimos dígitos', () => {
    expect(mascararCpf('12345678909')).toBe('***.456.789-**')
  })

  it('mascararCpf sem CPF (ou fora do formato) não mostra nada', () => {
    expect(mascararCpf(null)).toBe('')
    expect(mascararCpf(undefined)).toBe('')
    expect(mascararCpf('')).toBe('')
    expect(mascararCpf('123')).toBe('')
  })

  it('formatarCpf põe a pontuação para o campo', () => {
    expect(formatarCpf('12345678909')).toBe('123.456.789-09')
  })

  it('formatarCpf: null e vazio viram ""; outro formato volta como veio', () => {
    expect(formatarCpf(null)).toBe('')
    expect(formatarCpf('')).toBe('')
    expect(formatarCpf('123.456.789-09')).toBe('123.456.789-09')
  })
})
