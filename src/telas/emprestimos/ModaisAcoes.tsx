import { useState } from 'react'
import { api } from '../../api/cliente'
import { ModalFormulario } from '../../componentes/Modal'
import { useContaTrabalho } from '../../contexto/contaTrabalho'
import { formatarData } from '../../util/datas'
import { hojeBrasilia, somarDias } from './datas'
import { ESTADOS, type ItemEmprestimo } from './tipos'

type Props = {
  emprestimo: ItemEmprestimo
  aoFechar(): void
  /** Recebe o empréstimo atualizado devolvido pela API. */
  aoSalvar(atualizado: ItemEmprestimo): void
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
      <p>Data limite atual: <strong>{formatarData(emprestimo.data_limite)}</strong></p>
      <label>
        Dias adicionais
        <input type="number" name="dias_adicionais" min={1} step={1} inputMode="numeric" value={dias} onChange={e => setDias(e.target.value)} />
      </label>
      <p className="previa" aria-live="polite">{previa}</p>
    </ModalFormulario>
  )
}

/**
 * HU10 — Registrar devolução (RN32–RN37).
 * Decisão: sem a prévia "Devolução com atraso de N dias" do protótipo — o atraso depende de feriados
 * e pontos facultativos calculados pela API, e não há rota de prévia para ele. O atraso aparece no detalhe.
 */
export function ModalDevolucao({ emprestimo, aoFechar, aoSalvar }: Props) {
  const { comConta } = useContaTrabalho()
  const [solicitada, setSolicitada] = useState(false)
  const [hoje] = useState(hojeBrasilia)

  async function enviar(dados: FormData) {
    aoSalvar(await api<ItemEmprestimo>(comConta(`/emprestimos/${emprestimo.id}/devolucao`), {
      metodo: 'POST',
      corpo: {
        data_devolucao: String(dados.get('data_devolucao') ?? ''),
        estado_conservacao_retorno: String(dados.get('estado_conservacao_retorno') ?? ''),
        solicitada_pelo_dono: solicitada,
        justificativa: solicitada ? String(dados.get('justificativa') ?? '') : '',
      },
    }))
  }

  return (
    <ModalFormulario
      titulo={`Registrar devolução — ${emprestimo.objeto.nome}`}
      botao="Registrar devolução"
      aoEnviar={enviar}
      aoFechar={aoFechar}
    >
      <label>
        Data de devolução
        {/* RN34: vem com a data de hoje; não pode ser futura nem anterior ao empréstimo (conferido pela API) */}
        <input type="date" name="data_devolucao" defaultValue={hoje} min={emprestimo.data_emprestimo} max={hoje} />
      </label>
      <label>
        Estado de conservação no retorno
        <select name="estado_conservacao_retorno" defaultValue="">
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
