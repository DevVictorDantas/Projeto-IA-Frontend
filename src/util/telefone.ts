// Telefones do WhatsApp: a API guarda só os dígitos, com DDI (ex.: "5511987654321").

/** Para exibir: "+55 (11) 98765-4321"; outros formatos voltam como vieram. */
export function formatarTelefone(numero: string | null | undefined): string {
  if (!numero) return ''
  const m = /^55(\d{2})(\d{4,5})(\d{4})$/.exec(numero)
  return m ? `+55 (${m[1]}) ${m[2]}-${m[3]}` : numero
}

/** Para o campo do formulário: "(11) 98765-4321" (a API acrescenta o 55 de volta); outros, só os dígitos. */
export function telefoneParaCampo(numero: string | null | undefined): string {
  if (!numero) return ''
  const m = /^55(\d{2})(\d{4,5})(\d{4})$/.exec(numero)
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : numero
}
