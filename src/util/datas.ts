/** "2026-11-17" (como a API manda) → "17/11/2026" (como a tela mostra). Vazio ou nulo → "". */
export function formatarData(iso: string | null | undefined): string {
  if (!iso) return ''
  const [ano, mes, dia] = iso.slice(0, 10).split('-')
  return ano && mes && dia ? `${dia}/${mes}/${ano}` : iso
}

/**
 * Instante (ISO com hora, ex.: "2026-12-01T22:30:00Z") → data em Brasília "DD/MM/AAAA" (RN22).
 * Sem hora ("AAAA-MM-DD"), é só a data. Vazio ou nulo → "".
 */
export function formatarInstante(iso: string | null | undefined): string {
  if (!iso) return ''
  if (iso.length <= 10) return formatarData(iso)
  const instante = new Date(iso)
  if (Number.isNaN(instante.getTime())) return formatarData(iso)
  return new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric' }).format(instante)
}
