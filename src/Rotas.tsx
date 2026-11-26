import type { ReactNode } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Casca } from './componentes/Casca'
import { useSessao } from './sessao/contexto'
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

export function Rotas() {
  return (
    <Routes>
      <Route path="/entrar" element={<Entrar />} />
      <Route path="/criar-conta" element={<CriarConta />} />
      <Route element={<ComSessao><Casca /></ComSessao>}>
        <Route index element={<Inicio />} />
        <Route path="objetos" element={<Objetos />} />
        <Route path="objetos/:id" element={<Objeto />} />
        <Route path="contatos" element={<Contatos />} />
        <Route path="emprestimos" element={<Emprestimos />} />
        <Route path="emprestimos/:id" element={<Emprestimo />} />
        <Route path="configuracoes" element={<Configuracoes />} />
        <Route path="contas" element={<SoAdministrador><Contas /></SoAdministrador>} />
        <Route path="permissoes" element={<SoAdministrador><Permissoes /></SoAdministrador>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
