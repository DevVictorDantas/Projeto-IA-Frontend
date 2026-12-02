import { useEffect, useId, useState } from 'react'
import { ErroApi, api } from '../../api/cliente'
import { FotoObjeto } from '../../componentes/FotoObjeto'
import { ModalFormulario } from '../../componentes/Modal'
import { Pessoa } from '../../componentes/Visual'
import { useContaTrabalho } from '../../contexto/contaTrabalho'
import '../../estilos/objetos.css'
import '../../estilos/emprestimos.css'
import { TIPOS_FOTO, errosDoArquivo } from '../../util/arquivoFoto'
import { formatarData } from '../../util/datas'
import { hojeBrasilia, somarDias } from './datas'
import { ESTADOS, type ItemEmprestimo } from './tipos'

type Props = {
  emprestimo: ItemEmprestimo
  aoFechar(): void
  /** Recebe o empréstimo atualizado devolvido pela API. */
  aoSalvar(atualizado: ItemEmprestimo): void
}

/** Frase curta no topo das janelas: para que serve a ação (D71). */
function Ajuda({ children }: { children: string }) {
  return <p className="ajuda-modal">{children}</p>
}

/** Faixa no topo das janelas de ação: miniatura do objeto e com quem ele está (só visual). */
function ResumoEmprestimo({ emprestimo }: { emprestimo: ItemEmprestimo }) {
  return (
    <div className="resumo-modal">
      <FotoObjeto objeto={emprestimo.objeto} classe="miniatura-objeto" alt="" />
      <div className="resumo-modal-texto">
        <strong>{emprestimo.objeto.nome}</strong>
        <Pessoa nome={emprestimo.contato.nome} />
      </div>
    </div>
  )
}

/** HU09 — Renovar (RN29–RN31). A prévia é só a conta "data limite atual + N"; as regras ficam na API. */
export function ModalRenovar({ emprestimo, aoFechar, aoSalvar }: Props) {
  const { comConta } = useContaTrabalho()
  const [dias, setDias] = useState('')
  const n = /^\d+$/.test(dias.trim()) ? Number(dias) : 0
  const previa = n >= 1 && n <= 100_000 ? `Nova data limite: ${formatarData(somarDias(emprestimo.data_limite, n))}` : ''

  async function enviar() {
    aoSalvar(await api<ItemEmprestimo>(comConta(`/emprestimos/${emprestimo.id}/renovacoes`), {
      metodo: 'POST',
      corpo: { dias_adicionais: dias.trim() },
    }))
  }

  return (
    <ModalFormulario titulo={`Renovar — ${emprestimo.objeto.nome}`} botao="Renovar" aoEnviar={enviar} aoFechar={aoFechar}>
      <Ajuda>Use para combinar uma nova data limite com o contato.</Ajuda>
      <ResumoEmprestimo emprestimo={emprestimo} />
      <p>Data limite atual: <strong>{formatarData(emprestimo.data_limite)}</strong></p>
      <label>
        Dias adicionais
        <input type="number" name="dias_adicionais" min={1} step={1} inputMode="numeric" value={dias} onChange={e => setDias(e.target.value)} />
      </label>
      <p className="previa previa-prazo" aria-live="polite">{previa}</p>
    </ModalFormulario>
  )
}

/**
 * HU10 — Registrar devolução (RN32–RN37), com foto da devolução opcional (RN79).
 * Decisão: sem a prévia "Devolução com atraso de N dias" do protótipo — o atraso depende de feriados
 * e pontos facultativos calculados pela API, e não há rota de prévia para ele. O atraso aparece no detalhe.
 * `confirmar`: confirma a devolução informada por quem pegou emprestado — a janela vem preenchida
 * (data informada, estado no retorno = o de saída) e, sem foto nova, vale a foto do aviso.
 */
export function ModalDevolucao({ emprestimo, confirmar = false, aoFechar, aoSalvar }: Props & { confirmar?: boolean }) {
  const { comConta } = useContaTrabalho()
  const idDica = useId()
  const [solicitada, setSolicitada] = useState(false)
  const [hoje] = useState(hojeBrasilia)
  const [arquivo, setArquivo] = useState<File | null>(null)
  const [previa, setPrevia] = useState<string | null>(null)
  const aviso = confirmar ? emprestimo.aviso_devolucao ?? null : null

  useEffect(() => () => { if (previa) URL.revokeObjectURL(previa) }, [previa])

  function escolher(lista: FileList | null) {
    const escolhido = lista?.[0] ?? null
    setArquivo(escolhido)
    setPrevia(escolhido ? URL.createObjectURL(escolhido) : null)
  }

  async function enviar(dados: FormData) {
    const campos = {
      data_devolucao: String(dados.get('data_devolucao') ?? ''),
      estado_conservacao_retorno: String(dados.get('estado_conservacao_retorno') ?? ''),
      solicitada_pelo_dono: solicitada,
      justificativa: solicitada ? String(dados.get('justificativa') ?? '') : '',
    }
    const errosFoto = errosDoArquivo(arquivo)
    if (errosFoto.length) throw new ErroApi(422, errosFoto)
    let corpo: unknown = campos
    if (arquivo) {
      // Com foto: multipart com os mesmos campos (booleano como "true"/"false").
      const envio = new FormData()
      Object.entries(campos).forEach(([chave, valor]) => envio.append(chave, String(valor)))
      envio.append('foto', arquivo)
      corpo = envio
    }
    aoSalvar(await api<ItemEmprestimo>(comConta(`/emprestimos/${emprestimo.id}/devolucao`), { metodo: 'POST', corpo }))
  }

  const acao = confirmar ? 'Confirmar devolução' : 'Registrar devolução'
  return (
    <ModalFormulario
      titulo={`${acao} — ${emprestimo.objeto.nome}`}
      botao={acao}
      aoEnviar={enviar}
      aoFechar={aoFechar}
    >
      <Ajuda>Use quando o objeto voltou para você.</Ajuda>
      <ResumoEmprestimo emprestimo={emprestimo} />
      {aviso && (
        <p className="suave pequeno">
          Preenchida com a devolução informada por {aviso.username}. Os dias de atraso são contados até a data informada.
        </p>
      )}
      <label>
        Data de devolução
        {/* RN34: vem com a data de hoje (ou a informada); não pode ser futura nem anterior ao empréstimo (conferido pela API) */}
        <input type="date" name="data_devolucao" defaultValue={aviso?.data_devolucao ?? hoje} min={emprestimo.data_emprestimo} max={hoje} />
      </label>
      <label>
        Estado de conservação no retorno
        <select name="estado_conservacao_retorno" defaultValue={aviso ? emprestimo.estado_saida : ''}>
          <option value="">Selecione</option>
          {ESTADOS.map(e => <option key={e} value={e}>{e}</option>)}
        </select>
      </label>
      <p className="suave pequeno">Estado na saída: {emprestimo.estado_saida}</p>
      {/* LACUNA (RN37): a espec não diz se a opção só vale antes da data limite; fica sempre disponível, como no protótipo. */}
      <label className="check">
        <input type="checkbox" name="solicitada_pelo_dono" checked={solicitada} onChange={e => setSolicitada(e.target.checked)} /> Solicitada pelo dono
      </label>
      {solicitada && (
        <label>
          Justificativa
          <textarea name="justificativa" maxLength={500} />
        </label>
      )}
      <label>
        Foto da devolução (opcional)
        <input type="file" accept={TIPOS_FOTO.join(',')} aria-describedby={idDica} onChange={e => escolher(e.target.files)} />
        <span className="dica-campo" id={idDica}>
          {aviso
            ? `Sem foto aqui, fica a foto enviada por ${aviso.username}. JPEG, PNG ou WebP, até 5 MB.`
            : 'Mostra o estado em que o objeto voltou. JPEG, PNG ou WebP, até 5 MB.'}
        </span>
      </label>
      {previa && (
        <div className="campo-foto">
          <img className="foto-objeto previa" src={previa} alt="Prévia da foto" />
        </div>
      )}
    </ModalFormulario>
  )
}

/** HU11 — Registrar perda ou não devolução (RN38–RN41). A data vem com a data limite atual (RN39, D11). */
export function ModalNaoDevolucao({ emprestimo, aoFechar, aoSalvar }: Props) {
  const { comConta } = useContaTrabalho()

  async function enviar(dados: FormData) {
    aoSalvar(await api<ItemEmprestimo>(comConta(`/emprestimos/${emprestimo.id}/nao-devolucao`), {
      metodo: 'POST',
      corpo: {
        data_prevista_devolucao: String(dados.get('data_prevista_devolucao') ?? ''),
        motivo: String(dados.get('motivo') ?? ''),
      },
    }))
  }

  return (
    <ModalFormulario
      titulo={`Registrar perda/não devolução — ${emprestimo.objeto.nome}`}
      botao="Registrar não devolução"
      aoEnviar={enviar}
      aoFechar={aoFechar}
    >
      <Ajuda>Use quando o objeto não vai voltar (perdido, quebrado, não devolvido). O empréstimo fica encerrado no histórico.</Ajuda>
      <ResumoEmprestimo emprestimo={emprestimo} />
      <label>
        Data em que o objeto deveria ter sido devolvido
        <input type="date" name="data_prevista_devolucao" defaultValue={emprestimo.data_limite} />
      </label>
      <label>
        Motivo
        <textarea name="motivo" maxLength={500} />
      </label>
      <p className="suave pequeno">O objeto passará ao status "Extraviado" e não poderá mais ser emprestado.</p>
    </ModalFormulario>
  )
}

/**
 * Cancelar empréstimo (RN60): confirmação com o texto pronto da API (`confirmacao_cancelamento`) e a frase de ajuda.
 * Usa ModalFormulario (e não ModalConfirmar) porque este só aceita uma mensagem de texto, sem a frase de ajuda.
 */
export function ModalCancelar({ emprestimo, aoConfirmar, aoFechar }: {
  emprestimo: ItemEmprestimo
  aoConfirmar(): Promise<void>
  aoFechar(): void
}) {
  return (
    <ModalFormulario titulo="Cancelar empréstimo" botao="Cancelar empréstimo" classeBotao="perigo" rotuloFechar="Voltar" aoEnviar={aoConfirmar} aoFechar={aoFechar}>
      <Ajuda>Use quando o empréstimo foi registrado por engano ou não aconteceu. Ele continua no histórico do objeto, marcado como cancelado.</Ajuda>
      <p>{emprestimo.confirmacao_cancelamento}</p>
    </ModalFormulario>
  )
}
