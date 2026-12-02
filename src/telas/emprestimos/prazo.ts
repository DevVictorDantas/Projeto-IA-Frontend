// Contas de datas da linha do tempo e da barra dos dias do prazo (repaginação de 02/12/2026).
// Só usa datas que a API já entrega; "hoje" é o dia em Brasília (RN22), como a API calcula.
import { hojeBrasilia } from './datas'
import type { DetalheEmprestimo } from './tipos'

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
const UM_DIA = 86_400_000

/** "2026-11-19" → "19 nov 2026" (formato curto da linha do tempo). */
export function dataCurta(iso: string | null | undefined): string {
  if (!iso) return ''
  const [ano, mes, dia] = iso.slice(0, 10).split('-')
  const m = MESES[Number(mes) - 1]
  return ano && m && dia ? `${Number(dia)} ${m} ${ano}` : iso
}

/** Dias corridos de `de` até `ate` (datas "AAAA-MM-DD", sem fuso). */
function diasEntre(de: string, ate: string): number {
  return Math.round((Date.parse(`${ate.slice(0, 10)}T00:00:00Z`) - Date.parse(`${de.slice(0, 10)}T00:00:00Z`)) / UM_DIA)
}

export function dias(n: number): string {
  return n === 1 ? '1 dia' : `${n} dias`
}

/** Instante ISO (com hora) → data em Brasília "AAAA-MM-DD"; só data → ela mesma. */
export function diaDoInstante(iso: string | null): string | null {
  if (!iso) return null
  if (iso.length <= 10) return iso
  const instante = new Date(iso)
  return Number.isNaN(instante.getTime()) ? iso.slice(0, 10) : hojeBrasilia(instante)
}

export type ProgressoPrazo = {
  tom: 'verde' | 'ambar' | 'vermelho'
  /** Ex.: "Faltam 7 dias", "Vence hoje", "3 dias de atraso". */
  texto: string
  /** Dias do prazo já corridos (0..total). */
  decorridos: number
  total: number
}

/**
 * Barra de dias de um empréstimo em aberto (null se encerrado ou cancelado).
 * Vigente: dias até a data limite (âmbar a partir de 2 dias antes — RN45 — e na tolerância da RN28).
 * Atrasado: dias desde o vencimento efetivo (RN28, como a API conta).
 */
export function progressoPrazo(e: DetalheEmprestimo, hoje: string): ProgressoPrazo | null {
  if (e.situacao !== 'Ativo' && e.situacao !== 'Atrasado') return null
  const total = Math.max(1, diasEntre(e.data_emprestimo, e.data_limite))
  const decorridos = Math.min(total, Math.max(0, diasEntre(e.data_emprestimo, hoje)))
  if (e.situacao === 'Atrasado') {
    const atraso = Math.max(1, diasEntre(e.vencimento_efetivo ?? e.data_limite, hoje))
    return { tom: 'vermelho', texto: `${dias(atraso)} de atraso`, decorridos: total, total }
  }
  const faltam = diasEntre(hoje, e.data_limite)
  let texto: string
  if (faltam < 0) texto = `Prazo vencido — sem atraso até ${dataCurta(e.vencimento_efetivo ?? e.data_limite)}`
  else if (faltam === 0) texto = 'Vence hoje'
  else texto = faltam === 1 ? 'Falta 1 dia' : `Faltam ${faltam} dias`
  return { tom: faltam <= 2 ? 'ambar' : 'verde', texto, decorridos, total }
}
