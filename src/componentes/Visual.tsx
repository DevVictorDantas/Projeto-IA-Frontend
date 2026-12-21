// Peças visuais compartilhadas pelas telas (repaginação de 02/12/2026). Estilos em estilos/visual.css.
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Icone, type NomeIcone } from './Icone'

/** Cabeçalho de página: ícone num selo, título, subtítulo opcional e ações à direita. */
export function CabecalhoPagina({ icone, titulo, subtitulo, children }: {
  icone: NomeIcone; titulo: string; subtitulo?: ReactNode; children?: ReactNode
}) {
  return (
    <div className="cabeca cabeca-pagina">
      <div className="titulo-pagina">
        <span className="selo-pagina" aria-hidden="true"><Icone nome={icone} /></span>
        <div>
          <h1>{titulo}</h1>
          {subtitulo ? <p className="subtitulo">{subtitulo}</p> : null}
        </div>
      </div>
      {children ? <div className="acoes-pagina">{children}</div> : null}
    </div>
  )
}

const CORES_AVATAR = 6

function iniciais(nome: string) {
  const partes = nome.trim().split(/\s+/).filter(Boolean)
  if (!partes.length) return '?'
  const a = partes[0][0]
  const b = partes.length > 1 ? partes[partes.length - 1][0] : (partes[0][1] ?? '')
  return (a + b).toUpperCase()
}

function corDoNome(nome: string) {
  let h = 0
  for (const c of nome) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return h % CORES_AVATAR
}

/** Círculo com as iniciais; a cor vem do nome (sempre a mesma para a mesma pessoa). Decorativo: o nome fica no texto ao lado. */
export function Avatar({ nome, tamanho = 'm' }: { nome: string; tamanho?: 'p' | 'm' | 'g' }) {
  return (
    <span className={`avatar avatar-${tamanho} avatar-cor${corDoNome(nome)}`} aria-hidden="true">
      {iniciais(nome)}
    </span>
  )
}

/** Avatar + nome numa linha (uso em tabelas e listas). */
export function Pessoa({ nome, detalhe }: { nome: string; detalhe?: ReactNode }) {
  return (
    <span className="pessoa">
      <Avatar nome={nome} tamanho="p" />
      <span className="pessoa-texto">
        <span className="pessoa-nome">{nome}</span>
        {detalhe ? <span className="pessoa-detalhe">{detalhe}</span> : null}
      </span>
    </span>
  )
}

/** RN142: contato ligado a conta com nome completo — o nome completo e, se diferente, o nome que o dono digitou. */
export function NomeDaConta({ contato }: { contato: { nome: string; nome_cadastrado?: string | null; nome_completo?: string | null } }) {
  if (!contato.nome_completo) return null
  const cadastrado = contato.nome_cadastrado && contato.nome_cadastrado !== contato.nome ? contato.nome_cadastrado : null
  return (
    <span className="bloco nome-da-conta">
      <span className="nome-completo">{contato.nome_completo}</span>
      {cadastrado && <span className="cadastrado-como">cadastrado como {cadastrado}</span>}
    </span>
  )
}

/** Estado vazio: ícone grande, mensagem (texto exato da espec) e ação opcional. */
export function EstadoVazio({ icone, mensagem, dica, children }: {
  icone: NomeIcone; mensagem: string; dica?: ReactNode; children?: ReactNode
}) {
  return (
    <div className="estado-vazio">
      <span className="selo-vazio" aria-hidden="true"><Icone nome={icone} /></span>
      <p className="vazio">{mensagem}</p>
      {dica ? <p className="dica-vazio">{dica}</p> : null}
      {children ? <div className="acao-vazio">{children}</div> : null}
    </div>
  )
}

/** Esqueleto animado no carregamento. Mantém o texto "Carregando…" para leitores de tela (e para os testes). */
export function Esqueleto({ linhas = 3, tipo = 'linhas' }: { linhas?: number; tipo?: 'linhas' | 'cartoes' }) {
  return (
    <div className={`esqueleto esqueleto-${tipo}`}>
      <p className="carregando sr-only">Carregando…</p>
      {Array.from({ length: linhas }, (_, i) => <span key={i} className="osso" aria-hidden="true" />)}
    </div>
  )
}

/** Cartão de indicador (número grande + rótulo), opcionalmente um link. tom: cor de destaque. */
export function Indicador({ icone, rotulo, valor, tom = 'azul', para }: {
  icone: NomeIcone; rotulo: string; valor: number | string; tom?: 'azul' | 'verde' | 'vermelho' | 'ambar' | 'cinza'; para?: string
}) {
  const conteudo = (
    <>
      <span className="indicador-icone" aria-hidden="true"><Icone nome={icone} /></span>
      <span className="indicador-texto">
        <span className="indicador-valor num">{valor}</span>
        <span className="indicador-rotulo">{rotulo}</span>
      </span>
    </>
  )
  return para
    ? <Link className={`indicador tom-${tom}`} to={para}>{conteudo}</Link>
    : <div className={`indicador tom-${tom}`}>{conteudo}</div>
}
