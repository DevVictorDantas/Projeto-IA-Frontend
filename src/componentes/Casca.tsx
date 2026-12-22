import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ContextoAviso, type Avisar, type LinkAviso, type TipoAviso } from '../contexto/aviso'
import { useComunidade } from '../contexto/comunidade'
import { ContextoContaTrabalho, caminhoComConta, type MembroDaComunidade, type ContaTrabalho } from '../contexto/contaTrabalho'
import { apelidoEfetivo, guardarUltimaComunidade, podeConsultar, useSessao, type Modulo } from '../sessao/contexto'
import { useDados } from '../util/useDados'
import { Icone, Marca, type NomeIcone } from './Icone'
import { Avatar, Esqueleto } from './Visual'

const CHAVE_MENU = 'emprestaAi.menuCompacto'

function lerMenuCompacto(): boolean {
  try {
    return localStorage.getItem(CHAVE_MENU) === '1'
  } catch {
    return false
  }
}

type Item = { para: string; rotulo: string; icone: NomeIcone }

// Cada item aparece se a conta pode consultar o módulo dele (vem em `conta.modulos`).
const ITENS: (Item & { modulo?: Modulo })[] = [
  { para: '/', rotulo: 'Início', icone: 'inicio', modulo: 'emprestimos' },
  { para: '/objetos', rotulo: 'Meus objetos', icone: 'objetos', modulo: 'objetos' },
  // Vitrine: não depende de módulo, só de ter comunidade escolhida.
  { para: '/comunidade', rotulo: 'Explorar comunidade', icone: 'objetos' },
  { para: '/contatos', rotulo: 'Contatos', icone: 'contatos', modulo: 'contatos' },
  { para: '/emprestimos', rotulo: 'Emprestei', icone: 'emprestimos', modulo: 'emprestimos' },
  { para: '/configuracoes', rotulo: 'Configurações', icone: 'config', modulo: 'pontos_facultativos' },
  { para: '/peguei-emprestado', rotulo: 'Peguei emprestado', icone: 'pegueiEmprestado', modulo: 'peguei_emprestado' },
]

const ITEM_MEMBROS: Item = { para: '/membros', rotulo: 'Membros', icone: 'contatos' }
const ITEM_COMUNIDADES: Item = { para: '/comunidades', rotulo: 'Comunidades', icone: 'grade' }
const ITEM_CONTAS: Item = { para: '/contas', rotulo: 'Contas', icone: 'contas' }
const ITEM_PERMISSOES: Item = { para: '/permissoes', rotulo: 'Permissões', icone: 'permissoes' }
const ITEM_MINHAS: Item = { para: '/minhas-comunidades', rotulo: 'Minhas comunidades', icone: 'comunidade' }
// "Sobre" (D91): resumo do sistema e guia; para toda conta logada, com ou sem comunidade.
const ITEM_SOBRE: Item = { para: '/sobre', rotulo: 'Sobre', icone: 'info' }

const CHAVE_CONTA_TRABALHO = 'emprestaAi.contaTrabalho'

function lerContaTrabalho(): string | null {
  try {
    return sessionStorage.getItem(CHAVE_CONTA_TRABALHO)
  } catch {
    return null
  }
}

/** Telas de dados, onde o administrador escolhe a conta (RN72). Contas e Permissões não dependem disso. */
function telaDeDados(caminho: string): boolean {
  return !['/contas', '/permissoes', '/membros', '/comunidades', '/minhas-comunidades', '/minha-conta', '/sobre'].some(p => caminho.startsWith(p))
}

/**
 * Casca do sistema: menu lateral (ampliado ou compactado) + área de conteúdo.
 * No celular, o menu lateral vira uma gaveta aberta pelo botão "Menu" da barra do topo.
 */
export function Casca() {
  const { conta, sair } = useSessao()
  const local = useLocation()
  const navegar = useNavigate()
  const { atual: comunidade, escolher: escolherComunidade, admin } = useComunidade()
  const pessoal = comunidade?.pessoal ?? false
  const plataforma = conta?.administrador_plataforma ?? false
  const [compacto, setCompacto] = useState(lerMenuCompacto)
  // Celular: gaveta do menu aberta na tela em que foi aberta (trocar de tela fecha).
  const [menuAbertoEm, setMenuAbertoEm] = useState<string | null>(null)
  const menuAberto = menuAbertoEm === local.pathname
  const fecharMenu = () => setMenuAbertoEm(null)

  // Faixa de aviso: aparece na tela indicada (a atual ou a de destino de uma navegação) e some
  // assim que se sai dela; voltar depois para essa tela não traz o aviso de novo.
  const [aviso, setAviso] = useState<{ mensagem: string; tipo: TipoAviso; em: string; exibido: boolean; link?: LinkAviso } | null>(null)
  const caminhoAtual = useRef(local.pathname)
  useEffect(() => { caminhoAtual.current = local.pathname }, [local.pathname])
  const [chaveLocal, setChaveLocal] = useState(local.key)
  if (chaveLocal !== local.key) {
    // Mudou de tela (ajuste de estado durante a renderização, sem efeito):
    setChaveLocal(local.key)
    if (aviso?.exibido) setAviso(null) // já foi visto: sai junto com a tela
    else if (aviso && aviso.em === local.pathname) setAviso({ ...aviso, exibido: true }) // chegou ao destino
  }
  const avisar = useCallback<Avisar>((mensagem, tipo = 'ok', em, link) => {
    const destino = em ?? caminhoAtual.current
    setAviso({ mensagem, tipo, em: destino, exibido: destino === caminhoAtual.current, link })
  }, [])

  // RN72: o administrador escolhe a conta em que trabalha, entre os membros da comunidade; começa na própria.
  const participacoes = useDados<{ membros: MembroDaComunidade[] }>(admin && comunidade ? `/participacoes?c=${comunidade.id}` : null)
  const [escolhida, setEscolhida] = useState<string | null>(lerContaTrabalho)
  const contaTrabalho = useMemo<ContaTrabalho>(() => {
    const recarregarContas = participacoes.recarregar
    if (!admin || !conta) return { contaId: null, email: conta?.email ?? '', comConta: c => c, recarregarContas }
    const lista = (participacoes.dados?.membros ?? []).filter(m => m.situacao === 'Aprovada')
    const atual = lista.find(m => m.conta_id === escolhida) ?? lista.find(m => m.conta_id === conta.id) ?? lista[0]
    const contaId = atual?.conta_id ?? null
    return { contaId, email: atual?.email ?? conta.email, comConta: c => caminhoComConta(c, contaId), recarregarContas }
  }, [admin, conta, participacoes.dados, participacoes.recarregar, escolhida])
  // Lista de membros já carregada para esta comunidade? (recarregar na mesma comunidade não esconde a tela)
  const idComunidade = comunidade?.id ?? ''
  // Comunidade mudou por qualquer caminho (troca no menu, conta atualizada...): a conta de trabalho volta ao padrão.
  const [idAnterior, setIdAnterior] = useState(idComunidade)
  if (idAnterior !== idComunidade) {
    setIdAnterior(idComunidade)
    setEscolhida(null)
    try {
      sessionStorage.removeItem(CHAVE_CONTA_TRABALHO)
    } catch {
      // nada a limpar
    }
  }
  const [listaPronta, setListaPronta] = useState('')
  if (!participacoes.carregando && listaPronta !== idComunidade) setListaPronta(idComunidade)
  const membrosAprovados = (participacoes.dados?.membros ?? []).filter(m => m.situacao === 'Aprovada')

  function escolherConta(id: string) {
    setEscolhida(id)
    try {
      sessionStorage.setItem(CHAVE_CONTA_TRABALHO, id)
    } catch {
      // escolha só nesta visita
    }
  }

  /** Trocar de comunidade: guarda, zera a conta de trabalho, volta ao Início e recarrega os dados. */
  function trocarComunidade(id: string) {
    escolherComunidade(id)
    if (conta) guardarUltimaComunidade(conta.id, id)
    navegar('/')
  }

  function alternar() {
    const novo = !compacto
    setCompacto(novo)
    try {
      localStorage.setItem(CHAVE_MENU, novo ? '1' : '0')
    } catch {
      // preferência só nesta visita
    }
  }

  const link = ({ para, rotulo, icone }: Item) => (
    <NavLink key={para} to={para} end={para === '/'} title={compacto ? rotulo : undefined}>
      <Icone nome={icone} />
      <span className="rot">{rotulo}</span>
    </NavLink>
  )
  const rotAlternar = compacto ? 'Ampliar menu' : 'Compactar menu'
  const adminComunidade = admin && !!comunidade && !pessoal

  return (
    <ContextoAviso value={avisar}>
    <ContextoContaTrabalho value={contaTrabalho}>
    <div
      className={['casca', compacto && 'compacta', menuAberto && 'menu-aberto'].filter(Boolean).join(' ')}
      onKeyDown={e => { if (e.key === 'Escape' && menuAberto) fecharMenu() }}
    >
      <header className="topo-movel">
        <Marca />
        <button
          type="button"
          className="sec abrir-menu"
          onClick={() => setMenuAbertoEm(menuAberto ? null : local.pathname)}
          aria-controls="menu-lateral"
          aria-expanded={menuAberto}
        >
          <Icone nome={menuAberto ? 'fechar' : 'menu'} />
          <span>Menu</span>
        </button>
      </header>
      {menuAberto && <div className="fundo-menu" onClick={fecharMenu} aria-hidden="true" />}
      <aside className="lateral" id="menu-lateral">
        {/* Como no Gmail: três traços à esquerda da marca; compactado, ficam só os traços */}
        <div className="topo-lateral">
          <button
            type="button"
            className="alternar"
            onClick={alternar}
            aria-controls="menu-lateral"
            aria-expanded={!compacto}
            aria-label={rotAlternar}
            title={rotAlternar}
          >
            <Icone nome="menu" />
          </button>
          <Marca />
        </div>
        <nav aria-label="Principal" onClick={e => { if ((e.target as HTMLElement).closest('a')) fecharMenu() }}>
          {ITENS.filter(i => (i.modulo ? podeConsultar(comunidade, i.modulo) : !!comunidade && !pessoal && !comunidade.convidado)).map(link)}
          {link(ITEM_MINHAS)}
          {link(ITEM_SOBRE)}
          {(adminComunidade || plataforma) && <div className="grupo" aria-hidden="true">Administração</div>}
          {adminComunidade && link(ITEM_MEMBROS)}
          {plataforma && link(ITEM_COMUNIDADES)}
          {plataforma && link(ITEM_CONTAS)}
          {adminComunidade && link(ITEM_PERMISSOES)}
        </nav>
        <div className="conta">
          {/* Cartão da conta: avatar com as iniciais, apelido (ou nome de usuário) e e-mail; abre "Minha conta" */}
          <NavLink
            to="/minha-conta"
            className="cartao-conta"
            title={compacto ? `Minha conta — ${conta?.email ?? ''}` : 'Minha conta'}
            onClick={fecharMenu}
          >
            <Avatar nome={conta?.nome_completo || conta?.username || conta?.email || '?'} tamanho="m" />
            <span className="conta-texto">
              <span className="sr-only">Minha conta: </span>
              {/* RN141: com nome completo, o apelido efetivo; senão, o nome de usuário */}
              <span className="usuario">{apelidoEfetivo(conta) ?? conta?.username}</span>
              <span className="email">{conta?.email}</span>
            </span>
          </NavLink>
          {admin && <span className="perfil">{plataforma ? 'Administrador da plataforma' : 'Administrador'}</span>}
          {conta && (conta.comunidades.length > 1 || plataforma) && comunidade && (
            <label className="conta-trabalho">
              Comunidade
              <select value={comunidade.id} onChange={e => trocarComunidade(e.target.value)}>
                {conta.comunidades.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
            </label>
          )}
          {admin && comunidade && !pessoal && telaDeDados(local.pathname) && (
            <>
              <label className="conta-trabalho">
                Trabalhando na conta
                <select value={contaTrabalho.contaId ?? ''} onChange={e => escolherConta(e.target.value)} aria-describedby="dica-conta-trabalho">
                  {membrosAprovados.map(m => (
                    <option key={m.conta_id} value={m.conta_id}>{m.email}{m.conta_id === conta?.id ? ' (minha conta)' : ''}</option>
                  ))}
                </select>
              </label>
              {/* Dica (avaliação de usabilidade de 22/12): deixa claro em nome de quem se está agindo. */}
              <p className="dica-conta-trabalho" id="dica-conta-trabalho">
                {contaTrabalho.contaId && contaTrabalho.contaId !== conta?.id
                  ? `Você está agindo em nome de ${contaTrabalho.email}.`
                  : 'Escolha um membro para ver e cuidar dos dados dele.'}
              </p>
            </>
          )}
          <button type="button" className="sec sair" onClick={() => void sair()} title={compacto ? 'Sair' : undefined}>
            <Icone nome="sair" />
            <span className="rot">Sair</span>
          </button>
        </div>
      </aside>
      <div className="area">
        <main>
          {aviso && aviso.em === local.pathname && (
            <div className={`aviso ${aviso.tipo}`} role={aviso.tipo === 'erro' ? 'alert' : 'status'}>
              {aviso.mensagem}
              {aviso.link && <> <Link className="link" to={aviso.link.para}>{aviso.link.rotulo}</Link></>}
            </div>
          )}
          {/* Administrador: só mostra a tela depois de saber a lista de membros (a conta de trabalho vai em todo pedido). */}
          {admin && comunidade && listaPronta !== idComunidade ? <Esqueleto linhas={4} /> : <Outlet key={comunidade?.id ?? ''} />}
        </main>
      </div>
    </div>
    </ContextoContaTrabalho>
    </ContextoAviso>
  )
}
