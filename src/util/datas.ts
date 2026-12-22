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

/** Instante ISO → "DD/MM/AAAA às HH:MM", no horário de Brasília (avisos pelo WhatsApp). Vazio ou nulo → "". */
export function formatarDataHora(iso: string | null | undefined): string {
  if (!iso) return ''
  const instante = new Date(iso)
  if (Number.isNaN(instante.getTime())) return formatarData(iso)
  const partes = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false,
  }).formatToParts(instante)
  const p = (tipo: string) => partes.find(x => x.type === tipo)?.value ?? ''
  return `${p('day')}/${p('month')}/${p('year')} às ${p('hour')}:${p('minute')}`
}
