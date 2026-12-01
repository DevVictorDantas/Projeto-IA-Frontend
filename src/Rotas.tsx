import type { ReactNode } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Casca } from './componentes/Casca'
import { podeConsultar, useSessao } from './sessao/contexto'
import { DetalhePegueiEmprestado } from './telas/pegueiEmprestado/DetalhePegueiEmprestado'
import { PegueiEmprestado } from './telas/pegueiEmprestado/PegueiEmprestado'
import { Configuracoes } from './telas/Configuracoes'
import { Contas } from './telas/admin/Contas'
import { Permissoes } from './telas/admin/Permissoes'
import { Contatos } from './telas/contatos/Contatos'
import { Emprestimo } from './telas/emprestimos/Emprestimo'
import { Emprestimos } from './telas/emprestimos/Emprestimos'
import { Inicio } from './telas/Inicio'
import { Objeto } from './telas/objetos/Objeto'
import { Objetos } from './telas/objetos/Objetos'
import { CriarConta } from './telas/CriarConta'
import { Entrar } from './telas/Entrar'

/** RN01: sem sessão, só as telas de entrar e de criar conta. */
function ComSessao({ children }: { children: ReactNode }) {
  const { conta } = useSessao()
  const local = useLocation()
  if (!conta) return <Navigate to="/entrar" replace state={{ de: local.pathname }} />
  return children
}

/** Contas e permissões: só o perfil Administrador (RN64). Os demais voltam para o início. */
function SoAdministrador({ children }: { children: ReactNode }) {
  const { conta } = useSessao()
  if (conta?.perfil !== 'Administrador') return <Navigate to="/" replace />
  return children
}

/** Início: quem não consulta empréstimos (ex.: perfil Contato) vai para "Peguei emprestado". */
function TelaInicial() {
  const { conta } = useSessao()
  if (!podeConsultar(conta, 'emprestimos') && podeConsultar(conta, 'peguei_emprestado')) {
    return <Navigate to="/peguei-emprestado" replace />
  }
  return <Inicio />
}

export function Rotas() {
  return (
    <Routes>
      <Route path="/entrar" element={<Entrar />} />
      <Route path="/criar-conta" element={<CriarConta />} />
      <Route element={<ComSessao><Casca /></ComSessao>}>
        <Route index element={<TelaInicial />} />
        <Route path="objetos" element={<Objetos />} />
        <Route path="objetos/:id" element={<Objeto />} />
        <Route path="contatos" element={<Contatos />} />
        <Route path="emprestimos" element={<Emprestimos />} />
        <Route path="emprestimos/:id" element={<Emprestimo />} />
        <Route path="configuracoes" element={<Configuracoes />} />
        <Route path="peguei-emprestado" element={<PegueiEmprestado />} />
        <Route path="peguei-emprestado/:id" element={<DetalhePegueiEmprestado />} />
        <Route path="contas" element={<SoAdministrador><Contas /></SoAdministrador>} />
        <Route path="permissoes" element={<SoAdministrador><Permissoes /></SoAdministrador>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
