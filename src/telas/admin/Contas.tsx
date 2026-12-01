import { useState } from 'react'
import { api } from '../../api/cliente'
import { Icone } from '../../componentes/Icone'
import { ModalConfirmar, ModalFormulario } from '../../componentes/Modal'
import { useAviso } from '../../contexto/aviso'
import { useContaTrabalho } from '../../contexto/contaTrabalho'
import { useSessao } from '../../sessao/contexto'
import { useDados } from '../../util/useDados'

type Conta = { id: string; email: string; username: string; perfil: string; ativa: boolean; criado_em: string }

type Janela =
  | { tipo: 'nova' }
  | { tipo: 'perfil'; conta: Conta }
  | { tipo: 'senha'; conta: Conta }
  | { tipo: 'desativar'; conta: Conta }

const PERFIS = ['Dono', 'Contato', 'Administrador']

function campo(dados: FormData, nome: string): string {
  return String(dados.get(nome) ?? '')
}

function SeletorPerfil({ valor = 'Dono' }: { valor?: string }) {
  return (
    <label>
      Perfil
      <select name="perfil" defaultValue={valor}>
        {PERFIS.map(p => <option key={p} value={p}>{p}</option>)}
      </select>
    </label>
  )
}

/** HU18 — Gerenciar contas (só o perfil Administrador; a rota já barra o Dono). */
export function Contas() {
  const { conta: eu } = useSessao()
  const { recarregarContas } = useContaTrabalho()
  const avisar = useAviso()
  const contas = useDados<Conta[]>('/contas')
  const [janela, setJanela] = useState<Janela | null>(null)
  const fechar = () => setJanela(null)

  async function alterar(conta: Conta, mudanca: Partial<Pick<Conta, 'perfil' | 'ativa'>> & { senha?: string }) {
    await api(`/contas/${conta.id}`, { metodo: 'PATCH', corpo: mudanca })
    contas.recarregar()
    recarregarContas()
  }

  async function reativar(conta: Conta) {
    try {
      await alterar(conta, { ativa: true })
      avisar(`Conta ${conta.email} reativada.`)
    } catch (erro) {
      avisar(erro instanceof Error ? erro.message : String(erro), 'erro')
    }
  }

  return (
    <>
      <div className="cabeca">
        <h1>Contas</h1>
        <button type="button" className="prim" onClick={() => setJanela({ tipo: 'nova' })}>
          <Icone nome="mais" />Nova conta
        </button>
      </div>

      <section className="cartao tabela" aria-label="Lista de contas">
        {contas.erro ? (
          <p className="vazio" role="alert">{contas.erro[0]}</p>
        ) : !contas.dados ? (
          <p className="vazio">Carregando…</p>
        ) : (
          <table>
            <thead>
              <tr><th>Nome de usuário</th><th>E-mail</th><th>Perfil e situação</th><th><span className="sr">Ações</span></th></tr>
            </thead>
            <tbody>
              {contas.dados.map(c => (
                <tr key={c.id}>
                  <td className="titulo-linha">{c.username}{c.id === eu?.id && <span className="suave pequeno"> (você)</span>}</td>
                  <td data-rotulo="E-mail">{c.email}</td>
                  <td data-rotulo="Perfil e situação"><span className={`tag ${c.ativa ? 'vigente' : 'encerrado'}`}>{c.perfil} — {c.ativa ? 'ativa' : 'desativada'}</span></td>
                  <td className="acoes">
                    <button type="button" className="sec" onClick={() => setJanela({ tipo: 'perfil', conta: c })}>Alterar perfil</button>
                    <button type="button" className="sec" onClick={() => setJanela({ tipo: 'senha', conta: c })}>Redefinir senha</button>
                    {c.ativa
                      ? <button type="button" className="perigo" onClick={() => setJanela({ tipo: 'desativar', conta: c })}>Desativar</button>
                      : <button type="button" className="sec" onClick={() => void reativar(c)}>Reativar</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {janela?.tipo === 'nova' && (
        <ModalFormulario
          titulo="Nova conta"
          aoFechar={fechar}
          aoEnviar={async dados => {
            const corpo = {
              email: campo(dados, 'email').trim(),
              username: campo(dados, 'username').trim(),
              senha: campo(dados, 'senha'),
              perfil: campo(dados, 'perfil'),
            }
            await api('/contas', { metodo: 'POST', corpo })
            contas.recarregar()
            recarregarContas()
            avisar(`Conta ${corpo.email} cadastrada.`)
          }}
        >
          <label>E-mail<input type="email" name="email" autoComplete="off" /></label>
          <label>
            Nome de usuário
            <span className="dica-campo">De 3 a 30 caracteres: letras sem acento, números, ponto, hífen ou sublinhado</span>
            <input type="text" name="username" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={30} />
          </label>
          <label>Senha inicial (mínimo de 8 caracteres)<input type="password" name="senha" autoComplete="new-password" /></label>
          <SeletorPerfil />
        </ModalFormulario>
      )}

      {janela?.tipo === 'perfil' && (
        <ModalFormulario
          titulo="Alterar perfil"
          aoFechar={fechar}
          aoEnviar={async dados => {
            await alterar(janela.conta, { perfil: campo(dados, 'perfil') })
            avisar(`Perfil de ${janela.conta.email} salvo.`)
          }}
        >
          <p className="suave">{janela.conta.email}</p>
          <SeletorPerfil valor={janela.conta.perfil} />
          <p className="nota">A mudança vale a partir da próxima ação da conta.</p>
        </ModalFormulario>
      )}

      {janela?.tipo === 'senha' && (
        <ModalFormulario
          titulo="Redefinir senha"
          aoFechar={fechar}
          aoEnviar={async dados => {
            await alterar(janela.conta, { senha: campo(dados, 'senha') })
            avisar('Senha redefinida. A conta precisa entrar de novo.')
          }}
        >
          <p className="suave">{janela.conta.email}</p>
          <label>Nova senha (mínimo de 8 caracteres)<input type="password" name="senha" autoComplete="new-password" /></label>
          <p className="nota">Quem estiver conectado com esta conta precisará entrar de novo.</p>
        </ModalFormulario>
      )}

      {janela?.tipo === 'desativar' && (
        <ModalConfirmar
          titulo="Desativar conta"
          botao="Desativar"
          mensagem={`Desativar a conta ${janela.conta.email}? Ela não conseguirá mais entrar, mas os objetos, contatos e empréstimos ficam guardados e voltam se a conta for reativada.`}
          aoFechar={fechar}
          aoConfirmar={async () => {
            await alterar(janela.conta, { ativa: false })
            avisar(`Conta ${janela.conta.email} desativada.`)
          }}
        />
      )}
    </>
  )
}
