// Cache das fotos dos objetos (RN79): a foto é buscada com o token e mostrada por um object URL.
// Chave = id do objeto + versão (foto_atualizada_em): a mesma foto em vários lugares faz um pedido só;
// quando a versão muda, a URL antiga é liberada.
import { buscarImagem } from '../api/cliente'

type Entrada = { versao: string; url: Promise<string | null> }
const cache = new Map<string, Entrada>()

function liberar(entrada: Entrada): void {
  entrada.url.then(url => { if (url) URL.revokeObjectURL(url) }, () => {})
}

/** URL local da foto do objeto na versão dada, ou null se o servidor não tiver foto. */
export function urlDaFoto(objetoId: string, versao: string, caminho: string): Promise<string | null> {
  const atual = cache.get(objetoId)
  if (atual?.versao === versao) return atual.url
  if (atual) liberar(atual)
  const url = buscarImagem(caminho).then(blob => (blob ? URL.createObjectURL(blob) : null))
  const entrada = { versao, url }
  cache.set(objetoId, entrada)
  url.catch(() => { if (cache.get(objetoId) === entrada) cache.delete(objetoId) })  // erro: tenta de novo depois
  return url
}

/** Esquece todas as fotos (ex.: ao sair da conta) e libera as URLs. */
export function limparFotos(): void {
  cache.forEach(liberar)
  cache.clear()
}
