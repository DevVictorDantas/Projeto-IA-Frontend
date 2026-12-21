// CPF da conta (RN143): a API guarda só os 11 dígitos e só a própria conta o recebe.

const ONZE_DIGITOS = /^(\d{3})(\d{3})(\d{3})(\d{2})$/

/** Para exibir na tela: "***.456.789-**" (o CPF inteiro só aparece no campo, ao editar). */
export function mascararCpf(cpf: string | null | undefined): string {
  const m = ONZE_DIGITOS.exec(cpf ?? '')
  return m ? `***.${m[2]}.${m[3]}-**` : ''
}

/** Para o campo do formulário: "123.456.789-09"; null ou vazio → ""; outros formatos voltam como vieram. */
export function formatarCpf(cpf: string | null | undefined): string {
  if (!cpf) return ''
  const m = ONZE_DIGITOS.exec(cpf)
  return m ? `${m[1]}.${m[2]}.${m[3]}-${m[4]}` : cpf
}
