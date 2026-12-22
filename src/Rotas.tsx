import { useEffect, type ReactNode } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { guardarComunidade } from './api/cliente'
import { Casca } from './componentes/Casca'
import { useComunidade } from './contexto/comunidade'
import { guardarUltimaComunidade, podeConsultar, useSessao, type Conta } from './sessao/contexto'
import { DetalhePegueiEmprestado } from './telas/pegueiEmprestado/DetalhePegueiEmprestado'
import { PegueiEmprestado } from './telas/pegueiEmprestado/PegueiEmprestado'
import { Configuracoes } from './telas/Configuracoes'
import { Contas } from './telas/admin/Contas'
import { Comunidades } from './telas/admin/Comunidades'
import { Membros } from './telas/admin/Membros'
import { MinhaConta } from './telas/MinhaConta'
import { MinhasComunidades } from './telas/MinhasComunidades'
import { Permissoes } from './telas/admin/Permissoes'
import { ObjetosComunidade } from './telas/comunidade/ObjetosComunidade'
import { Contatos } from './telas/contatos/Contatos'
import { Emprestimo } from './telas/emprestimos/Emprestimo'
import { Emprestimos } from './telas/emprestimos/Emprestimos'
import { Inicio } from './telas/Inicio'
import { Objeto } from './telas/objetos/Objeto'
import { Objetos } from './telas/objetos/Objetos'
import { CriarConta } from './telas/CriarConta'
import { Entrar } from './telas/Entrar'
import { Simulador } from './telas/simulador/Simulador'
import { Sobre } from './telas/Sobre'

/**
 * Links das mensagens do WhatsApp trazem `?comunidade=<id>`: passa a trabalhar nessa comunidade (se a conta
 * tem acesso a ela; senão, ignora) e abre o mesmo caminho sem o parâmetro. Nada da tela aparece antes da troca,
 * para nenhum pedido sair com o X-Comunidade antigo.
 */
function AplicarComunidade({ conta, id }: { conta: Conta; id: string }) {
  const local = useLocation()
  const navegar = useNavigate()
  useEffect(() => {
    if (conta.comunidades.some(c => c.id === id)) {
      guardarComunidade(id)
      guardarUltimaComunidade(conta.id, id)
    }
    const resto = new URLSearchParams(local.search)
    resto.delete('comunidade')
    const busca = resto.toString()
    navegar(local.pathname + (busca ? `?${busca}` : ''), { replace: true })
  }, [conta, id, local.pathname, local.search, navegar])
  return null
}

/** RN01: sem sessão, só as telas de entrar e de criar conta (e o simulador). Depois de entrar, volta ao caminho pedido. */
function ComSessao({ children }: { children: ReactNode }) {
  const { conta } = useSessao()
  const local = useLocation()
  if (!conta) return <Navigate to="/entrar" replace state={{ de: local.pathname + local.search }} />
  const comunidade = new URLSearchParams(local.search).get('comunidade')
  if (comunidade) return <AplicarComunidade conta={conta} id={comunidade} />
  return children
}

/** Permissões e Membros: administrador da comunidade ou da plataforma. Os demais voltam para o início. */
function SoAdministrador({ children }: { children: ReactNode }) {
  const { admin } = useComunidade()
  if (!admin) return <Navigate to="/" replace />
  return children
}

/** Comunidades e Contas: só o administrador da plataforma. */
function SoPlataforma({ children }: { children: ReactNode }) {
  const { conta } = useSessao()
  if (!conta?.administrador_plataforma) return <Navigate to="/" replace />
  return children
}

/**
 * Conta sem comunidade aprovada só tem "Minhas comunidades" (a plataforma também Comunidades e Contas):
 * as demais rotas levam para lá.
 */
function ComComunidade({ children }: { children: ReactNode }) {
  const { conta } = useSessao()
  const { atual } = useComunidade()
  const local = useLocation()
  // Convidado só tem "Peguei emprestado"; uso pessoal não tem vitrine, Membros nem Permissões.
  if (atual?.convidado && !local.pathname.startsWith('/peguei-emprestado')) return <Navigate to="/peguei-emprestado" replace />
  if (atual?.pessoal && ['/comunidade', '/membros', '/permissoes'].includes(local.pathname)) return <Navigate to="/" replace />
  if (conta && conta.comunidades.length === 0) {
    if (conta.administrador_plataforma && local.pathname === '/') return <Navigate to="/comunidades" replace />
    const livre = conta.administrador_plataforma && ['/comunidades', '/contas'].includes(local.pathname)
    if (!livre) return <Navigate to="/minhas-comunidades" replace />
  }
  return children
}

/** Início: quem não consulta empréstimos na comunidade atual vai para "Peguei emprestado". */
function TelaInicial() {
  const { atual } = useComunidade()
  if (!podeConsultar(atual, 'emprestimos') && podeConsultar(atual, 'peguei_emprestado')) {
    return <Navigate to="/peguei-emprestado" replace />
  }
  return <Inicio />
}

export function Rotas() {
  return (
    <Routes>
      <Route path="/entrar" element={<Entrar />} />
      <Route path="/criar-conta" element={<CriarConta />} />
      {/* Ferramenta local de demonstração: só funciona com WHATSAPP_MODO=simulador no backend. */}
      <Route path="/simulador" element={<Simulador />} />
      <Route element={<ComSessao><Casca /></ComSessao>}>
        <Route path="minhas-comunidades" element={<MinhasComunidades />} />
        <Route path="minha-conta" element={<MinhaConta />} />
        {/* "Sobre" (D91): funciona sem comunidade e para o convidado (fora do ComComunidade). */}
        <Route path="sobre" element={<Sobre />} />
        <Route path="comunidades" element={<ComComunidade><SoPlataforma><Comunidades /></SoPlataforma></ComComunidade>} />
        <Route path="contas" element={<ComComunidade><SoPlataforma><Contas /></SoPlataforma></ComComunidade>} />
        <Route path="membros" element={<ComComunidade><SoAdministrador><Membros /></SoAdministrador></ComComunidade>} />
        <Route path="permissoes" element={<ComComunidade><SoAdministrador><Permissoes /></SoAdministrador></ComComunidade>} />
        <Route index element={<ComComunidade><TelaInicial /></ComComunidade>} />
        <Route path="objetos" element={<ComComunidade><Objetos /></ComComunidade>} />
        <Route path="objetos/:id" element={<ComComunidade><Objeto /></ComComunidade>} />
        <Route path="comunidade" element={<ComComunidade><ObjetosComunidade /></ComComunidade>} />
        <Route path="contatos" element={<ComComunidade><Contatos /></ComComunidade>} />
        <Route path="emprestimos" element={<ComComunidade><Emprestimos /></ComComunidade>} />
        <Route path="emprestimos/:id" element={<ComComunidade><Emprestimo /></ComComunidade>} />
        <Route path="configuracoes" element={<ComComunidade><Configuracoes /></ComComunidade>} />
        <Route path="peguei-emprestado" element={<ComComunidade><PegueiEmprestado /></ComComunidade>} />
        <Route path="peguei-emprestado/:id" element={<ComComunidade><DetalhePegueiEmprestado /></ComComunidade>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
