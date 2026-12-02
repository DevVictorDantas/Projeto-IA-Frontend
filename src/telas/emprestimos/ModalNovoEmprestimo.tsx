import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ErroApi, api } from '../../api/cliente'
import { ListaErros, ModalFormulario } from '../../componentes/Modal'
import { useAviso } from '../../contexto/aviso'
import { useContaTrabalho } from '../../contexto/contaTrabalho'
import { useDados } from '../../util/useDados'
import '../../estilos/emprestimos.css'
import type { ItemEmprestimo, OpcoesEmprestimo, Previa } from './tipos'

export type PropsNovoEmprestimo = {
  /** Objeto já escolhido (botão "Emprestar" do detalhe do objeto). */
  objetoId?: string
  aoFechar(): void
}

/** Espera a pessoa parar de digitar antes de pedir a prévia. */
const ESPERA_PREVIA_MS = 250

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
  const [previa, setPrevia] = useState<{ chave: string; texto: string | null } | null>(null)

  const hoje = opcoes.dados?.hoje ?? ''
  const dataEfetiva = data ?? hoje // RN15: vem com a data de hoje
  const contato = opcoes.dados?.contatos.find(c => c.id === contatoId)
  const bloqueio = contato?.bloqueado ? contato.mensagem : null // RN20

  // RN23: data limite e dias faltantes assim que o prazo é preenchido.
  const chavePrevia = prazo.trim() ? `${prazo.trim()}|${dataEfetiva}` : null
  useEffect(() => {
    if (chavePrevia === null) return
    const [prazoDias, dataEmprestimo] = chavePrevia.split('|')
    let ativo = true
    const espera = setTimeout(() => {
      const query = new URLSearchParams({ prazo_dias: prazoDias })
      if (dataEmprestimo) query.set('data_emprestimo', dataEmprestimo)
      api<Previa>(comConta(`/emprestimos/previa?${query}`))
        .then(r => { if (ativo) setPrevia({ chave: chavePrevia, texto: r.texto }) })
        .catch(() => { if (ativo) setPrevia({ chave: chavePrevia, texto: null }) })
    }, ESPERA_PREVIA_MS)
    return () => { ativo = false; clearTimeout(espera) }
  }, [chavePrevia, comConta])
  const textoPrevia = previa && previa.chave === chavePrevia ? previa.texto : null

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
