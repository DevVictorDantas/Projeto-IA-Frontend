import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ErroApi, api } from '../../api/cliente'
import { ListaErros, ModalFormulario } from '../../componentes/Modal'
import { useAviso } from '../../contexto/aviso'
import { useContaTrabalho } from '../../contexto/contaTrabalho'
import { useDados } from '../../util/useDados'
import '../../estilos/emprestimos.css'
import { usePreviaPrazo } from './previa'
import type { ItemEmprestimo, OpcoesEmprestimo } from './tipos'

export type PropsNovoEmprestimo = {
  /** Objeto já escolhido (botão "Emprestar" do detalhe do objeto). */
  objetoId?: string
  aoFechar(): void
}

/**
 * HU08 — Registrar empréstimo (RN13–RN21, RN23). Depois de salvar, abre sempre a página do
 * empréstimo criado, com o aviso de registro, de qualquer tela em que a janela foi aberta.
 */
export function ModalNovoEmprestimo({ objetoId, aoFechar }: PropsNovoEmprestimo) {
  const { comConta } = useContaTrabalho()
  const navegar = useNavigate()
  const avisar = useAviso()
  const opcoes = useDados<OpcoesEmprestimo>(comConta('/emprestimos/opcoes'))
  const [objeto, setObjeto] = useState(objetoId ?? '')
  const [contatoId, setContatoId] = useState('')
  const [data, setData] = useState<string | null>(null)
  const [prazo, setPrazo] = useState('')

  const hoje = opcoes.dados?.hoje ?? ''
  const dataEfetiva = data ?? hoje // RN15: vem com a data de hoje
  const contato = opcoes.dados?.contatos.find(c => c.id === contatoId)
  const bloqueio = contato?.bloqueado ? contato.mensagem : null // RN20

  // RN23: data limite e dias faltantes assim que o prazo é preenchido.
  const textoPrevia = usePreviaPrazo(prazo, dataEfetiva)

  async function enviar(dados: FormData) {
    if (bloqueio) throw new ErroApi(422, [bloqueio]) // RN20: não deixa salvar
    const criado = await api<ItemEmprestimo>(comConta('/emprestimos'), {
      metodo: 'POST',
      corpo: {
        objeto_id: objeto,
        contato_id: contatoId,
        data_emprestimo: dataEfetiva,
        prazo_dias: prazo.trim(),
        observacao: String(dados.get('observacao') ?? ''),
      },
    })
    const pagina = `/emprestimos/${criado.id}`
    avisar(`Empréstimo de ${criado.objeto.nome} para ${criado.contato.nome} registrado.`, 'ok', pagina)
    navegar(pagina)
  }

  const objetos = opcoes.dados?.objetos ?? []
  return (
    <ModalFormulario titulo="Novo empréstimo" botao="Registrar empréstimo" aoEnviar={enviar} aoFechar={aoFechar} desabilitado={!!bloqueio}>
      {opcoes.erro && <ListaErros erros={opcoes.erro} />}
      <label>
        Objeto
        <select name="objeto_id" value={objeto} onChange={e => setObjeto(e.target.value)}>
          <option value="">Selecione</option>
          {objetos.map(o => <option key={o.id} value={o.id}>{o.nome} ({o.estado_conservacao})</option>)}
        </select>
      </label>
      {opcoes.dados?.mensagem_objetos && <p className="suave pequeno">{opcoes.dados.mensagem_objetos}</p>}
      <label>
        Contato
        <select name="contato_id" value={contatoId} onChange={e => setContatoId(e.target.value)}>
          <option value="">Selecione</option>
          {(opcoes.dados?.contatos ?? []).map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
        </select>
      </label>
      <p className="alerta-contato" role="alert">{bloqueio ?? ''}</p>
      <label>
        Data do empréstimo
        <input type="date" name="data_emprestimo" value={dataEfetiva} max={hoje || undefined} onChange={e => setData(e.target.value)} />
      </label>
      <label>
        Prazo em dias
        <input type="number" name="prazo_dias" min={1} step={1} inputMode="numeric" value={prazo} onChange={e => setPrazo(e.target.value)} />
      </label>
      <p className="previa previa-prazo" aria-live="polite">{textoPrevia ?? ''}</p>
      <label>
        Observação (opcional)
        <textarea name="observacao" maxLength={500} placeholder="Ex.: vou precisar de volta no dia 10" />
      </label>
    </ModalFormulario>
  )
}
