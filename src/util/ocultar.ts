// Cartões de ajuda com "Ocultar" (Primeiros passos, "Como funciona"): a escolha vale por conta e por comunidade.
// localStorage pode falhar (modo privado etc.), então tudo em try/catch.

export function chaveOculto(nome: string, conta: string, comunidade: string): string {
  return `empresta-ai:${nome}:${conta}:${comunidade}`
}

export function lerOculto(chave: string): boolean {
  try { return localStorage.getItem(chave) === '1' } catch { return false }
}

export function guardarOculto(chave: string): void {
  try { localStorage.setItem(chave, '1') } catch { /* sem armazenamento: some só até recarregar */ }
}
