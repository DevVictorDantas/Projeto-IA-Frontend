// RN79 — foto do objeto (ou, sem foto, um quadro com o ícone da categoria). A foto é protegida
// por login: vem por buscarImagem (com o token) e aparece por um object URL (cache em util/fotos).
import { useEffect, useState } from 'react'
import { useContaTrabalho } from '../contexto/contaTrabalho'
import { urlDaFoto } from '../util/fotos'
import { Icone, type NomeIcone } from './Icone'

const ICONE_DA_CATEGORIA: Record<string, NomeIcone> = {
  CD: 'disco',
  'DVD/Blu-ray': 'disco',
  'Video game': 'controle',
  Livro: 'livro',
  'Jogo de tabuleiro': 'dado',
  Ferramentas: 'ferramenta',
}

export type ObjetoComFoto = { id: string; nome: string; categoria?: string; foto_atualizada_em?: string | null }

/**
 * `objeto.id` é a chave do cache: para fotos de outra rota, use uma chave própria (ex.: `dev:<id do empréstimo>`).
 * `caminho` = rota da foto (já com `comConta`); padrão `/objetos/{id}/foto`. `alt` = texto da imagem.
 */
export function FotoObjeto({ objeto, classe = '', caminho: outroCaminho, alt }: {
  objeto: ObjetoComFoto
  classe?: string
  caminho?: string
  alt?: string
}) {
  const { comConta } = useContaTrabalho()
  const versao = objeto.foto_atualizada_em ?? null
  const chave = versao ? `${objeto.id}|${versao}` : null
  const padrao = comConta(`/objetos/${objeto.id}/foto`)
  const caminho = outroCaminho ?? padrao
  const [carregada, setCarregada] = useState<{ chave: string; url: string | null } | null>(null)

  useEffect(() => {
    if (!versao || !chave) return
    let ativo = true
    urlDaFoto(objeto.id, versao, caminho)
      .then(url => { if (ativo) setCarregada({ chave, url }) })
      .catch(() => { if (ativo) setCarregada({ chave, url: null }) })
    return () => { ativo = false }
  }, [objeto.id, versao, chave, caminho])

  const url = carregada && carregada.chave === chave ? carregada.url : null
  if (url) return <img className={`foto-objeto ${classe}`} src={url} alt={alt ?? `Foto de ${objeto.nome}`} />
  return (
    <div className={`foto-objeto sem-foto ${classe}`} aria-hidden="true">
      <Icone nome={ICONE_DA_CATEGORIA[objeto.categoria ?? ''] ?? 'objetos'} />
    </div>
  )
}
