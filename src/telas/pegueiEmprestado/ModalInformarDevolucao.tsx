import { useEffect, useId, useState } from 'react'
import { ErroApi, api } from '../../api/cliente'
import { ModalFormulario } from '../../componentes/Modal'
import { useContaTrabalho } from '../../contexto/contaTrabalho'
import '../../estilos/objetos.css'
import { TIPOS_FOTO, errosDoArquivo } from '../../util/arquivoFoto'
import { hojeBrasilia } from '../emprestimos/datas'
import type { ItemPegueiEmprestado } from './tipos'

const MSG_SEM_FOTO = 'Anexe uma foto do objeto'

/**
 * Quem pegou emprestado informa a devolução: foto obrigatória (RN79), data (padrão hoje, não futura nem
 * antes do empréstimo — conferido pela API) e comentário opcional. O dono confirma depois.
 */
export function ModalInformarDevolucao({ item, aoFechar, aoSalvar }: {
  item: ItemPegueiEmprestado
  aoFechar(): void
  aoSalvar(atualizado: ItemPegueiEmprestado): void
}) {
  const { comConta } = useContaTrabalho()
  const idDica = useId()
  const [hoje] = useState(hojeBrasilia)
  const [arquivo, setArquivo] = useState<File | null>(null)
  const [previa, setPrevia] = useState<string | null>(null)

  useEffect(() => () => { if (previa) URL.revokeObjectURL(previa) }, [previa])

  function escolher(lista: FileList | null) {
    const escolhido = lista?.[0] ?? null
    setArquivo(escolhido)
    setPrevia(escolhido ? URL.createObjectURL(escolhido) : null)
  }

  async function enviar(dados: FormData) {
    if (!arquivo) throw new ErroApi(422, [MSG_SEM_FOTO])
    const errosFoto = errosDoArquivo(arquivo)
    if (errosFoto.length) throw new ErroApi(422, errosFoto)
    const envio = new FormData()
    envio.append('foto', arquivo)
    const data = String(dados.get('data_devolucao') ?? '')
    if (data) envio.append('data_devolucao', data)  // vazio = hoje (API)
    const comentario = String(dados.get('comentario') ?? '').trim()
    if (comentario) envio.append('comentario', comentario)
    aoSalvar(await api<ItemPegueiEmprestado>(comConta(`/peguei-emprestado/${item.id}/devolucao`), { metodo: 'POST', corpo: envio }))
  }

  return (
    <ModalFormulario titulo={`Informar devolução — ${item.objeto.nome}`} botao="Informar devolução" aoEnviar={enviar} aoFechar={aoFechar}>
      <label>
        Foto do objeto
        <input type="file" accept={TIPOS_FOTO.join(',')} aria-describedby={idDica} onChange={e => escolher(e.target.files)} />
        <span className="dica-campo" id={idDica}>Obrigatória: mostra o estado em que o objeto foi devolvido. JPEG, PNG ou WebP, até 5 MB.</span>
      </label>
      {previa && (
        <div className="campo-foto">
          <img className="foto-objeto previa" src={previa} alt="Prévia da foto" />
        </div>
      )}
      <label>
        Data da devolução
        <input type="date" name="data_devolucao" defaultValue={hoje} min={item.data_emprestimo} max={hoje} />
      </label>
      <label>
        Comentário (opcional)
        <textarea name="comentario" maxLength={500} />
      </label>
      <p className="suave pequeno">O dono de {item.objeto.nome} ({item.dono.username}) vai confirmar a devolução.</p>
    </ModalFormulario>
  )
}
