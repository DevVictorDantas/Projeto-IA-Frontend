import { useEffect, useId, useRef, useState } from 'react'
import { ErroApi, api } from '../../api/cliente'
import { FotoObjeto } from '../../componentes/FotoObjeto'
import { ModalFormulario } from '../../componentes/Modal'
import { useContaTrabalho } from '../../contexto/contaTrabalho'
import '../../estilos/objetos.css'
import { TIPOS_FOTO, errosDoArquivo } from '../../util/arquivoFoto'
import { CATEGORIAS, ESTADOS, type ObjetoResumo } from './comum'

type Props = {
  /** Ausente = novo objeto (HU02); presente = editar (HU04). */
  objeto?: Pick<ObjetoResumo, 'id' | 'nome' | 'categoria' | 'estado_conservacao' | 'foto_atualizada_em' | 'observacao'>
  categorias?: string[]
  aoFechar(): void
  aoSalvar(): void
}

const MSG_SALVO_SEM_FOTO = 'O objeto foi salvo sem a foto.'
const MSG_OUTRA_FOTO = 'O objeto foi salvo sem a foto. Escolha outra foto ou cancele.'

/** HU02/HU04 — as regras (RN06–RN08, RN79) são conferidas pela API, com as mensagens exatas da espec. */
export function ModalObjeto({ objeto, categorias = CATEGORIAS, aoFechar, aoSalvar }: Props) {
  const { comConta } = useContaTrabalho()
  const idDica = useId()
  const idDicaObs = useId()
  // Objeto já gravado nesta janela (ex.: a foto falhou depois do cadastro): tentar de novo edita, não duplica.
  const salvoId = useRef<string | null>(objeto?.id ?? null)
  const [arquivo, setArquivo] = useState<File | null>(null)
  const [previa, setPrevia] = useState<string | null>(null)
  const [removerFoto, setRemoverFoto] = useState(false)
  const [versaoCampo, setVersaoCampo] = useState(0)  // muda a key do campo de arquivo para limpá-lo

  useEffect(() => () => { if (previa) URL.revokeObjectURL(previa) }, [previa])

  const temFotoAtual = Boolean(objeto?.foto_atualizada_em) && !removerFoto

  function escolher(lista: FileList | null) {
    const escolhido = lista?.[0] ?? null
    setArquivo(escolhido)
    setPrevia(escolhido ? URL.createObjectURL(escolhido) : null)
  }

  function remover() {
    setArquivo(null)
    setPrevia(null)
    setVersaoCampo(v => v + 1)
    if (objeto?.foto_atualizada_em) setRemoverFoto(true)
  }

  async function enviar(dados: FormData) {
    const corpo = {
      nome: String(dados.get('nome') ?? ''),
      categoria: String(dados.get('categoria') ?? '') || null,
      estado_conservacao: String(dados.get('estado_conservacao') ?? '') || null,
      observacao: String(dados.get('observacao') ?? ''),
    }
    const errosFoto = errosDoArquivo(arquivo)
    if (errosFoto.length) throw new ErroApi(422, errosFoto)

    let id = salvoId.current
    if (id) await api(comConta(`/objetos/${id}`), { metodo: 'PUT', corpo })
    else id = (await api<{ id: string }>(comConta('/objetos'), { metodo: 'POST', corpo })).id
    salvoId.current = id

    try {
      if (arquivo) {
        const envio = new FormData()
        envio.append('foto', arquivo)
        await api(comConta(`/objetos/${id}/foto`), { metodo: 'PUT', corpo: envio })
      } else if (removerFoto) {
        await api(comConta(`/objetos/${id}/foto`), { metodo: 'DELETE' })
      }
    } catch (erro) {
      aoSalvar()  // o objeto já foi gravado: a lista mostra os dados novos
      // 422 = problema no arquivo (outra foto resolve); outros erros (ex.: 403 sem permissão de editar) não
      if (erro instanceof ErroApi) throw new ErroApi(erro.status, [...erro.mensagens, erro.status === 422 ? MSG_OUTRA_FOTO : MSG_SALVO_SEM_FOTO])
      throw erro
    }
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
      <label>
        Observação (opcional)
        <textarea name="observacao" maxLength={500} defaultValue={objeto?.observacao ?? ''} aria-describedby={idDicaObs} />
        <span className="dica-campo" id={idDicaObs}>Detalhes técnicos: modelo, voltagem, acessórios, defeitos conhecidos…</span>
      </label>
      <label>
        Foto (opcional)
        <input
          key={versaoCampo}
          type="file"
          accept={TIPOS_FOTO.join(',')}
          aria-describedby={idDica}
          onChange={e => escolher(e.target.files)}
        />
        <span className="dica-campo" id={idDica}>JPEG, PNG ou WebP, até 5 MB. Mostra o estado do objeto.</span>
      </label>
      {(previa || temFotoAtual || removerFoto) && (
        <div className="campo-foto">
          {previa ? (
            <img className="foto-objeto previa" src={previa} alt="Prévia da foto" />
          ) : temFotoAtual && objeto ? (
            <FotoObjeto objeto={objeto} classe="previa" />
          ) : (
            <p className="dica-campo">A foto será removida ao salvar.</p>
          )}
          {(previa || temFotoAtual) && (
            <button type="button" className="sec" onClick={remover}>Remover foto</button>
          )}
        </div>
      )}
    </ModalFormulario>
  )
}
