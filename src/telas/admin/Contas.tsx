import { useState } from 'react'
import { api } from '../../api/cliente'
import { Icone } from '../../componentes/Icone'
import { ModalConfirmar, ModalFormulario } from '../../componentes/Modal'
import { CabecalhoPagina, Esqueleto, Pessoa } from '../../componentes/Visual'
import { useAviso } from '../../contexto/aviso'
import { useContaTrabalho } from '../../contexto/contaTrabalho'
import { useSessao } from '../../sessao/contexto'
import { useDados } from '../../util/useDados'

type Conta = { id: string; email: string; username: string; administrador_plataforma: boolean; ativa: boolean; criado_em: string }
type Comunidade = { id: string; nome: string; ativa: boolean }

type Janela =
  | { tipo: 'nova' }
  | { tipo: 'plataforma'; conta: Conta }
  | { tipo: 'senha'; conta: Conta }
  | { tipo: 'desativar'; conta: Conta }

function campo(dados: FormData, nome: string): string {
  return String(dados.get(nome) ?? '')
}

/** HU18 — Gerenciar contas (só o administrador da plataforma; a rota já barra os demais). */
export function Contas() {
  const { conta: eu } = useSessao()
  const { recarregarContas } = useContaTrabalho()
  const avisar = useAviso()
  const contas = useDados<Conta[]>('/contas')
  const comunidades = useDados<Comunidade[]>('/comunidades')
  const ativas = (comunidades.dados ?? []).filter(c => c.ativa)
  const [janela, setJanela] = useState<Janela | null>(null)
  const fechar = () => setJanela(null)

  async function alterar(conta: Conta, mudanca: Partial<Pick<Conta, 'administrador_plataforma' | 'ativa'>> & { senha?: string }) {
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
      <CabecalhoPagina
        icone="contas"
        titulo="Contas"
        subtitulo={contas.dados
          ? `${contas.dados.length} ${contas.dados.length === 1 ? 'conta cadastrada' : 'contas cadastradas'} na plataforma`
          : 'Contas de todas as comunidades da plataforma'}
      >
        <button type="button" className="prim" onClick={() => setJanela({ tipo: 'nova' })}>
          <Icone nome="mais" />Nova conta
        </button>
      </CabecalhoPagina>
      <p className="nota nota-topo">
        Todas as contas da plataforma. Desativar impede a entrada sem apagar o histórico: objetos, contatos e empréstimos
        voltam se a conta for reativada.
      </p>

      <section className="cartao tabela" aria-label="Lista de contas">
        {contas.erro ? (
          <p className="vazio" role="alert">{contas.erro[0]}</p>
        ) : !contas.dados ? (
          <div className="esqueleto-cartao"><Esqueleto linhas={4} /></div>
        ) : (
          <table>
            <thead>
              <tr><th>Nome de usuário</th><th>E-mail</th><th>Situação</th><th><span className="sr">Ações</span></th></tr>
            </thead>
            <tbody>
              {contas.dados.map(c => (
                <tr key={c.id}>
                  <td className="titulo-linha"><Pessoa nome={c.username} detalhe={c.id === eu?.id ? '(você)' : undefined} /></td>
                  <td data-rotulo="E-mail">{c.email}</td>
                  <td data-rotulo="Situação">
                    <span className="tags">
                      <span className={`tag ${c.ativa ? 'vigente' : 'encerrado'}`}>{c.ativa ? 'ativa' : 'desativada'}</span>
                      {c.administrador_plataforma && <span className="tag informada">Administrador da plataforma</span>}
                    </span>
                  </td>
                  <td className="acoes">
                    <button type="button" className="sec" onClick={() => setJanela({ tipo: 'plataforma', conta: c })}>Administração da plataforma</button>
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
              comunidade_id: campo(dados, 'comunidade_id'),
              papel: campo(dados, 'papel'),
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
          <label>
            Comunidade
            <select name="comunidade_id" defaultValue="">
              <option value="">Escolha a comunidade</option>
              {ativas.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
            </select>
          </label>
          <label>
            Papel
            <select name="papel" defaultValue="Membro">
              <option value="Membro">Membro</option>
              <option value="Administrador">Administrador</option>
            </select>
          </label>
          <p className="nota">A conta já entra aprovada na comunidade escolhida.</p>
        </ModalFormulario>
      )}

      {janela?.tipo === 'plataforma' && (
        <ModalFormulario
          titulo="Administração da plataforma"
          aoFechar={fechar}
          aoEnviar={async dados => {
            await alterar(janela.conta, { administrador_plataforma: dados.get('administrador_plataforma') === 'on' })
            avisar(`Administração da plataforma de ${janela.conta.email} salva.`)
          }}
        >
          <p className="suave">{janela.conta.email}</p>
          <label className="linha">
            <input type="checkbox" name="administrador_plataforma" defaultChecked={janela.conta.administrador_plataforma} />
            Administrador da plataforma
          </label>
          <p className="nota">Cria comunidades e contas e vê todas as comunidades. É preciso manter pelo menos um.</p>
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
