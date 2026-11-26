import { api } from '../../api/cliente'
import { ModalFormulario } from '../../componentes/Modal'
import { useContaTrabalho } from '../../contexto/contaTrabalho'
import { CATEGORIAS, ESTADOS, type ObjetoResumo } from './comum'

type Props = {
  /** Ausente = novo objeto (HU02); presente = editar (HU04). */
  objeto?: Pick<ObjetoResumo, 'id' | 'nome' | 'categoria' | 'estado_conservacao'>
  categorias?: string[]
  aoFechar(): void
  aoSalvar(): void
}

/** HU02/HU04 — as regras (RN06–RN08) são conferidas pela API, com as mensagens exatas da espec. */
export function ModalObjeto({ objeto, categorias = CATEGORIAS, aoFechar, aoSalvar }: Props) {
  const { comConta } = useContaTrabalho()

  async function enviar(dados: FormData) {
    const corpo = {
      nome: String(dados.get('nome') ?? ''),
      categoria: String(dados.get('categoria') ?? '') || null,
      estado_conservacao: String(dados.get('estado_conservacao') ?? '') || null,
    }
    if (objeto) await api(comConta(`/objetos/${objeto.id}`), { metodo: 'PUT', corpo })
    else await api(comConta('/objetos'), { metodo: 'POST', corpo })
    aoSalvar()
  }

  return (
    <ModalFormulario titulo={objeto ? 'Editar objeto' : 'Novo objeto'} aoFechar={aoFechar} aoEnviar={enviar}>
      <label>
        Nome
        <input type="text" name="nome" maxLength={100} defaultValue={objeto?.nome ?? ''} />
      </label>
      <label>
        Categoria
        <select name="categoria" defaultValue={objeto?.categoria ?? ''}>
          <option value="">Selecione</option>
          {categorias.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </label>
      <label>
        Estado de conservação
        <select name="estado_conservacao" defaultValue={objeto?.estado_conservacao ?? ''}>
          <option value="">Selecione</option>
          {ESTADOS.map(e => <option key={e} value={e}>{e}</option>)}
        </select>
      </label>
    </ModalFormulario>
  )
}
