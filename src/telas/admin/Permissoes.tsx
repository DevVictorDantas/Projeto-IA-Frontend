import { useState } from 'react'
import { ErroApi, MSG_SEM_SERVIDOR, api } from '../../api/cliente'
import { Icone } from '../../componentes/Icone'
import { ListaErros } from '../../componentes/Modal'
import { CabecalhoPagina, Esqueleto } from '../../componentes/Visual'
import { useAviso } from '../../contexto/aviso'
import { useComunidade } from '../../contexto/comunidade'
import { useDados } from '../../util/useDados'

// Tela de permissões por papel (Administrador e Membro) e módulo, na comunidade atual — FORA DA ESPEC (pedido do dono; substitui RN68–RN70).

const MODULOS = [
  { chave: 'objetos', rotulo: 'Objetos' },
  { chave: 'contatos', rotulo: 'Contatos' },
  { chave: 'emprestimos', rotulo: 'Empréstimos' },
  { chave: 'pontos_facultativos', rotulo: 'Pontos facultativos' },
  // Consultar = ver a área; cadastrar = usar código de convite e informar devolução.
  { chave: 'peguei_emprestado', rotulo: 'Peguei emprestado' },
] as const

const OPERACOES = [
  { chave: 'cadastrar', rotulo: 'Cadastrar' },
  { chave: 'consultar', rotulo: 'Consultar' },
  { chave: 'editar', rotulo: 'Editar' },
  { chave: 'excluir', rotulo: 'Excluir' },
  { chave: 'exclusivo_dono', rotulo: 'Exclusivo dono' },
] as const

/** Rótulo da operação no módulo: em Empréstimos, "excluir" é cancelar (o empréstimo nunca é apagado). */
function rotuloOperacao(modulo: Modulo, operacao: (typeof OPERACOES)[number]): string {
  return modulo === 'emprestimos' && operacao.chave === 'excluir' ? 'Cancelar' : operacao.rotulo
}

const PERFIS = ['Administrador', 'Membro'] as const

type Modulo = (typeof MODULOS)[number]['chave']
type Operacao = (typeof OPERACOES)[number]['chave']
type Marcas = Record<Operacao, boolean>
type PermissoesPerfil = Record<Modulo, Marcas>
type Todas = Record<(typeof PERFIS)[number], PermissoesPerfil>

function iguais(a: PermissoesPerfil, b: PermissoesPerfil): boolean {
  return MODULOS.every(m => OPERACOES.every(o => a[m.chave][o.chave] === b[m.chave][o.chave]))
}

/** Um cartão por perfil: as marcas só são gravadas no botão "Salvar perfil", todas de uma vez. */
function CartaoPerfil({ perfil, salvo, aoSalvar }: { perfil: string; salvo: PermissoesPerfil; aoSalvar(p: PermissoesPerfil): void }) {
  const avisar = useAviso()
  const [marcas, setMarcas] = useState(salvo)
  const [erros, setErros] = useState<string[]>([])
  const [salvando, setSalvando] = useState(false)
  const alterado = !iguais(marcas, salvo)
  const idTitulo = `perfil-${perfil}`

  function marcar(modulo: Modulo, operacao: Operacao, valor: boolean) {
    setMarcas(atual => ({ ...atual, [modulo]: { ...atual[modulo], [operacao]: valor } }))
  }

  async function salvar() {
    setSalvando(true)
    setErros([])
    try {
      const gravado = await api<PermissoesPerfil>(`/permissoes/${perfil}`, { metodo: 'PUT', corpo: marcas })
      setMarcas(gravado)
      aoSalvar(gravado)
      avisar(`Permissões do perfil ${perfil} salvas.`)
    } catch (erro) {
      setErros(erro instanceof ErroApi ? erro.mensagens : [MSG_SEM_SERVIDOR])
    } finally {
      setSalvando(false)
    }
  }

  return (
    <section className="cartao permissoes" aria-labelledby={idTitulo}>
      <div className="linha entre">
        <div className="titulo-perfil">
          <span className="selo-linha" aria-hidden="true"><Icone nome={perfil === 'Administrador' ? 'permissoes' : 'contatos'} /></span>
          <h2 id={idTitulo}>Perfil {perfil}</h2>
        </div>
        <div className="linha">
          {alterado && <span className="tag tolerancia">Alterações não salvas</span>}
          <button type="button" className="prim" onClick={() => void salvar()} disabled={salvando}>Salvar perfil</button>
        </div>
      </div>
      <ListaErros erros={erros} />
      <div className="rolagem-horizontal">
        <table className="grade">
          <thead>
            <tr>
              <th>Módulo</th>
              {OPERACOES.map(o => <th key={o.chave} className="marca-col">{o.rotulo}</th>)}
            </tr>
          </thead>
          <tbody>
            {MODULOS.map(m => (
              <tr key={m.chave}>
                <td>{m.rotulo}</td>
                {OPERACOES.map(o => (
                  <td key={o.chave} className="marca-col">
                    <input
                      type="checkbox"
                      aria-label={`${m.rotulo}: ${rotuloOperacao(m.chave, o).toLowerCase()}`}
                      title={rotuloOperacao(m.chave, o)}
                      checked={marcas[m.chave][o.chave]}
                      onChange={e => marcar(m.chave, o.chave, e.target.checked)}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export function Permissoes() {
  const { atual } = useComunidade()
  const todas = useDados<Todas>('/permissoes')
  // Guarda o que foi salvo por último em cada perfil, para saber o que ainda não foi salvo.
  const [salvos, setSalvos] = useState<Partial<Todas>>({})

  return (
    <>
      <CabecalhoPagina
        icone="permissoes"
        titulo="Permissões"
        subtitulo="O que cada papel pode fazer em cada módulo da comunidade"
      />
      <p className="nota permissoes-nota">
        Papéis da comunidade <strong>{atual?.nome}</strong>: marque o que cada um pode fazer em cada módulo. <strong>Exclusivo dono</strong> marcado: o papel também vê e altera
        os dados das outras contas da comunidade; desmarcado: só os da própria conta. As mudanças valem na próxima ação de cada conta
        e só são gravadas ao clicar em <strong>Salvar perfil</strong>. Aprovar membros e mudar permissões é sempre do administrador.
        Nas telas de dados, o administrador escolhe um membro em <strong>Trabalhando na conta</strong> e age em nome dele.
      </p>
      {todas.erro && <div className="aviso erro" role="alert">{todas.erro[0]}</div>}
      {!todas.dados && !todas.erro && <div className="cartao"><Esqueleto linhas={5} /></div>}
      {todas.dados && PERFIS.filter(p => todas.dados![p]).map(p => (
        <CartaoPerfil
          key={p}
          perfil={p}
          salvo={salvos[p] ?? todas.dados![p]}
          aoSalvar={gravado => setSalvos(s => ({ ...s, [p]: gravado }))}
        />
      ))}
    </>
  )
}
