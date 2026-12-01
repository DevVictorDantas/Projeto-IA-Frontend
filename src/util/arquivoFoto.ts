// RN79 — conferência do arquivo de foto na tela (a API confere o conteúdo de novo: o tipo informado
// pelo navegador não vale como prova). Usada na foto do objeto e nas fotos da devolução.
export const TIPOS_FOTO = ['image/jpeg', 'image/png', 'image/webp']
export const TAMANHO_MAXIMO_FOTO = 5 * 1024 * 1024
export const MSG_FORMATO_FOTO = 'A foto deve ser uma imagem JPEG, PNG ou WebP'
export const MSG_TAMANHO_FOTO = 'A foto deve ter até 5 MB'

/** Erros do arquivo escolhido (nenhum arquivo = nenhum erro; quem exige a foto confere à parte). */
export function errosDoArquivo(arquivo: File | null): string[] {
  if (!arquivo) return []
  if (!TIPOS_FOTO.includes(arquivo.type)) return [MSG_FORMATO_FOTO]
  if (arquivo.size > TAMANHO_MAXIMO_FOTO) return [MSG_TAMANHO_FOTO]
  return []
}
