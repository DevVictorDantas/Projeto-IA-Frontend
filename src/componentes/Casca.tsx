import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { ContextoAviso, type Avisar, type TipoAviso } from '../contexto/aviso'
import { ContextoContaTrabalho, caminhoComConta, type ContaResumo, type ContaTrabalho } from '../contexto/contaTrabalho'
import { podeConsultar, useSessao, type Modulo } from '../sessao/contexto'
import { useDados } from '../util/useDados'
import { Icone, Marca, type NomeIcone } from './Icone'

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
const ITENS: (Item & { modulo: Modulo })[] = [
  { para: '/', rotulo: 'Início', icone: 'inicio', modulo: 'emprestimos' },
  { para: '/objetos', rotulo: 'Objetos', icone: 'objetos', modulo: 'objetos' },
  { para: '/contatos', rotulo: 'Contatos', icone: 'contatos', modulo: 'contatos' },
  { para: '/emprestimos', rotulo: 'Empréstimos', icone: 'emprestimos', modulo: 'emprestimos' },
  { para: '/configuracoes', rotulo: 'Configurações', icone: 'config', modulo: 'pontos_facultativos' },
  { para: '/peguei-emprestado', rotulo: 'Peguei emprestado', icone: 'pegueiEmprestado', modulo: 'peguei_emprestado' },
]

// Só para o perfil Administrador (HU18 e tela de permissões, FORA DA ESPEC).
const ITENS_ADMIN: Item[] = [
  { para: '/contas', rotulo: 'Contas', icone: 'contas' },
  { para: '/permissoes', rotulo: 'Permissões', icone: 'permissoes' },
]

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
  return !caminho.startsWith('/contas') && !caminho.startsWith('/permissoes')
}

/**
 * Casca do sistema: menu lateral (ampliado ou compactado) + área de conteúdo.
 * No celular, o menu lateral vira uma gaveta aberta pelo botão "Menu" da barra do topo.
 */
export function Casca() {
  const { conta, sair } = useSessao()
  const local = useLocation()
  const [compacto, setCompacto] = useState(lerMenuCompacto)
  // Celular: gaveta do menu aberta na tela em que foi aberta (trocar de tela fecha).
  const [menuAbertoEm, setMenuAbertoEm] = useState<string | null>(null)
  const menuAberto = menuAbertoEm === local.pathname
  const fecharMenu = () => setMenuAbertoEm(null)
  const admin = conta?.perfil === 'Administrador'

  // Faixa de aviso: aparece na tela indicada (a atual ou a de destino de uma navegação) e some
  // assim que se sai dela; voltar depois para essa tela não traz o aviso de novo.
  const [aviso, setAviso] = useState<{ mensagem: string; tipo: TipoAviso; em: string; exibido: boolean } | null>(null)
  const caminhoAtual = useRef(local.pathname)
  useEffect(() => { caminhoAtual.current = local.pathname }, [local.pathname])
  const [chaveLocal, setChaveLocal] = useState(local.key)
  if (chaveLocal !== local.key) {
    // Mudou de tela (ajuste de estado durante a renderização, sem efeito):
    setChaveLocal(local.key)
    if (aviso?.exibido) setAviso(null) // já foi visto: sai junto com a tela
    else if (aviso && aviso.em === local.pathname) setAviso({ ...aviso, exibido: true }) // chegou ao destino
  }
  const avisar = useCallback<Avisar>((mensagem, tipo = 'ok', em) => {
    const destino = em ?? caminhoAtual.current
    setAviso({ mensagem, tipo, em: destino, exibido: destino === caminhoAtual.current })
  }, [])

  // RN72: o administrador escolhe a conta em que trabalha; começa na própria.
  const contas = useDados<ContaResumo[]>(admin ? '/contas' : null)
  const [escolhida, setEscolhida] = useState<string | null>(lerContaTrabalho)
  const contaTrabalho = useMemo<ContaTrabalho>(() => {
    const recarregarContas = contas.recarregar
    if (!admin || !conta) return { contaId: null, email: conta?.email ?? '', comConta: c => c, recarregarContas }
    const lista = contas.dados ?? []
    const atual = lista.find(c => c.id === escolhida) ?? lista.find(c => c.id === conta.id)
    const contaId = atual?.id ?? conta.id
    return { contaId, email: atual?.email ?? conta.email, comConta: c => caminhoComConta(c, contaId), recarregarContas }
  }, [admin, conta, contas.dados, contas.recarregar, escolhida])

  function escolherConta(id: string) {
    setEscolhida(id)
    try {
      sessionStorage.setItem(CHAVE_CONTA_TRABALHO, id)
    } catch {
      // escolha só nesta visita
    }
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
          {ITENS.filter(i => podeConsultar(conta, i.modulo)).map(link)}
          {admin && (
            <>
              <p className="grupo" aria-hidden="true">Administração</p>
              {ITENS_ADMIN.map(link)}
            </>
          )}
        </nav>
        <div className="conta">
          <span className="email">{conta?.email}</span>
          {admin && <span className="perfil">Administrador</span>}
          <button type="button" className="sec" onClick={() => void sair()} title={compacto ? 'Sair' : undefined}>
            <Icone nome="sair" />
            <span className="rot">Sair</span>
          </button>
        </div>
      </aside>
      <div className="area">
        <main>
          {admin && telaDeDados(local.pathname) && (
            <div className="conta-trabalho">
              <label>
                Trabalhando na conta
                <select value={contaTrabalho.contaId ?? ''} onChange={e => escolherConta(e.target.value)}>
                  {(contas.dados ?? []).filter(c => c.ativa || c.id === contaTrabalho.contaId).map(c => (
                    <option key={c.id} value={c.id}>{c.email}{c.id === conta?.id ? ' (minha conta)' : ''}</option>
                  ))}
                </select>
              </label>
            </div>
          )}
          {aviso && aviso.em === local.pathname && (
            <div className={`aviso ${aviso.tipo}`} role={aviso.tipo === 'erro' ? 'alert' : 'status'}>{aviso.mensagem}</div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
    </ContextoContaTrabalho>
    </ContextoAviso>
  )
}
