/** "2026-11-17" (como a API manda) → "17/11/2026" (como a tela mostra). Vazio ou nulo → "". */
export function formatarData(iso: string | null | undefined): string {
  if (!iso) return ''
  const [ano, mes, dia] = iso.slice(0, 10).split('-')
  return ano && mes && dia ? `${dia}/${mes}/${ano}` : iso
}
