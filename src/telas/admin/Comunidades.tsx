import { useState } from 'react'
import { api } from '../../api/cliente'
import { Icone } from '../../componentes/Icone'
import { ModalConfirmar, ModalFormulario } from '../../componentes/Modal'
import { CabecalhoPagina, Esqueleto, EstadoVazio } from '../../componentes/Visual'
import { useAviso } from '../../contexto/aviso'
import { useAtualizarConta } from '../../sessao/useAtualizarConta'
import { useDados } from '../../util/useDados'

type Comunidade = { id: string; nome: string; ativa: boolean; membros: number; pendentes: number; pessoal?: boolean }

type Janela =
  | { tipo: 'nova' }
  | { tipo: 'renomear'; comunidade: Comunidade }
  | { tipo: 'desativar'; comunidade: Comunidade }
  | { tipo: 'administrador'; comunidade: Comunidade }

const texto = (dados: FormData, nome: string) => String(dados.get(nome) ?? '').trim()

/** HU27 — Comunidades (só a plataforma; a rota já barra os demais). */
export function Comunidades() {
  const avisar = useAviso()
  const atualizarConta = useAtualizarConta()
  const lista = useDados<Comunidade[]>('/comunidades')
  const [janela, setJanela] = useState<Janela | null>(null)
  const fechar = () => setJanela(null)

  async function alterar(c: Comunidade, mudanca: { nome?: string; ativa?: boolean }) {
    await api(`/comunidades/${c.id}`, { metodo: 'PATCH', corpo: mudanca })
    lista.recarregar()
    void atualizarConta() // o seletor "Comunidade" lista as ativas
  }

  async function ativar(c: Comunidade) {
    try {
      await alterar(c, { ativa: true })
      avisar(`Comunidade ${c.nome} ativada.`)
    } catch (erro) {
      avisar(erro instanceof Error ? erro.message : String(erro), 'erro')
    }
  }

  return (
    <>
      <CabecalhoPagina icone="comunidade" titulo="Comunidades" subtitulo="Grupos da plataforma, seus membros e cadastros pendentes">
        <button type="button" className="prim" onClick={() => setJanela({ tipo: 'nova' })}>
          <Icone nome="mais" />Nova comunidade
        </button>
      </CabecalhoPagina>
      <p className="nota nota-topo">
        Crie comunidades e indique quem administra cada uma. Desativar uma comunidade impede o uso, mas guarda os dados.
      </p>

      <section className="cartao tabela" aria-label="Lista de comunidades">
        {lista.erro ? (
          <p className="vazio" role="alert">{lista.erro[0]}</p>
        ) : !lista.dados ? (
          <div className="esqueleto-cartao"><Esqueleto linhas={4} /></div>
        ) : lista.dados.length === 0 ? (
          <EstadoVazio icone="comunidade" mensagem="Nenhuma comunidade cadastrada" />
        ) : (
          <table>
            <thead>
              <tr><th>Comunidade</th><th>Situação</th><th>Membros</th><th>Pendentes</th><th><span className="sr">Ações</span></th></tr>
            </thead>
            <tbody>
              {lista.dados.map(c => (
                <tr key={c.id}>
                  <td className="titulo-linha">
                    <span className="nome-comunidade">
                      <span className={`selo-linha${c.pessoal ? ' pessoal' : ''}`} aria-hidden="true"><Icone nome={c.pessoal ? 'contatos' : 'comunidade'} /></span>
                      <span>
                        {c.nome}
                        {c.pessoal && <> <span className="tag vigente">Pessoal</span></>}
                      </span>
                    </span>
                  </td>
                  <td data-rotulo="Situação"><span className={`tag ${c.ativa ? 'vigente' : 'encerrado'}`}>{c.ativa ? 'Ativa' : 'Desativada'}</span></td>
                  <td data-rotulo="Membros" className="num">{c.membros}</td>
                  <td data-rotulo="Pendentes" className="num">{c.pendentes > 0 ? <span className="contador-secao alerta">{c.pendentes}</span> : c.pendentes}</td>
                  <td className="acoes">
                    {!c.pessoal && <button type="button" className="sec" onClick={() => setJanela({ tipo: 'renomear', comunidade: c })}>Renomear</button>}
                    {!c.pessoal && <button type="button" className="sec" onClick={() => setJanela({ tipo: 'administrador', comunidade: c })}>Indicar administrador</button>}
                    {c.ativa
                      ? <button type="button" className="perigo" onClick={() => setJanela({ tipo: 'desativar', comunidade: c })}>Desativar</button>
                      : <button type="button" className="sec" onClick={() => void ativar(c)}>Ativar</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {janela?.tipo === 'nova' && (
        <ModalFormulario
          titulo="Nova comunidade"
          aoFechar={fechar}
          aoEnviar={async dados => {
            const nome = texto(dados, 'nome')
            await api('/comunidades', { metodo: 'POST', corpo: { nome } })
            lista.recarregar()
            void atualizarConta()
            avisar(`Comunidade ${nome} criada.`)
          }}
        >
          <label>Nome da comunidade<input type="text" name="nome" autoComplete="off" maxLength={100} /></label>
          <p className="nota">Depois de criar, indique o administrador da comunidade.</p>
        </ModalFormulario>
      )}

      {janela?.tipo === 'renomear' && (
        <ModalFormulario
          titulo="Renomear comunidade"
          aoFechar={fechar}
          aoEnviar={async dados => {
            const nome = texto(dados, 'nome')
            await alterar(janela.comunidade, { nome })
            avisar(`Comunidade renomeada para ${nome}.`)
          }}
        >
          <label>Nome da comunidade<input type="text" name="nome" autoComplete="off" maxLength={100} defaultValue={janela.comunidade.nome} /></label>
        </ModalFormulario>
      )}

      {janela?.tipo === 'administrador' && (
        <ModalFormulario
          titulo="Indicar administrador"
          aoFechar={fechar}
          aoEnviar={async dados => {
            const login = texto(dados, 'login')
            await api(`/comunidades/${janela.comunidade.id}/administradores`, { metodo: 'POST', corpo: { login } })
            lista.recarregar()
            void atualizarConta()
            avisar(`${login} agora é administrador da comunidade ${janela.comunidade.nome}.`)
          }}
        >
          <p className="suave">{janela.comunidade.nome}</p>
          <label>
            E-mail ou nome de usuário
            <input type="text" name="login" autoComplete="off" autoCapitalize="none" spellCheck={false} />
          </label>
          <p className="nota">A conta precisa já existir. Se ainda não participa da comunidade, entra já aprovada; se participa, vira administrador.</p>
        </ModalFormulario>
      )}

      {janela?.tipo === 'desativar' && (
        <ModalConfirmar
          titulo="Desativar comunidade"
          botao="Desativar"
          mensagem={`Desativar a comunidade ${janela.comunidade.nome}? Ninguém consegue trabalhar nela, mas os dados ficam guardados e voltam se ela for ativada de novo.`}
          aoFechar={fechar}
          aoConfirmar={async () => {
            await alterar(janela.comunidade, { ativa: false })
            avisar(`Comunidade ${janela.comunidade.nome} desativada.`)
          }}
        />
      )}
    </>
  )
}
