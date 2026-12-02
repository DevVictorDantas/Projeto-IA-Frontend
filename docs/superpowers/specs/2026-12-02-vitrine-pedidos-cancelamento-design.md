# Objetos da comunidade, pedidos "Quero pegar" e cancelamento de empréstimo — desenho e contrato

Data: 02/12/2026. Aprovado pelo dono (Victor) na conversa. Três partes independentes.

## Por quê

- Hoje cada membro só vê os próprios objetos (RN03). O dono quer que os membros vejam o acervo da
  comunidade, saibam quando um objeto emprestado volta e peçam para pegar. O pedido só registra o
  interesse; tudo depende da aprovação do dono.
- "Excluir empréstimo" apaga do banco. O dono quer **cancelar**: o empréstimo fica salvo e aparece
  no histórico do objeto como cancelado.

## Regras comuns

- Tudo dentro da comunidade escolhida (`X-Comunidade`, RN99, RLS). Nada de outra comunidade.
- Mensagens em pt-BR, formato de erro `{detail, erros}` (ErroRegra). SQL só com `%s` e
  `psycopg2.sql` (o `test_sql_seguro` proíbe f-string e `%` em SQL).
- Schema idempotente: `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`; tabela nova entra na lista de
  tabelas com RLS do `schema.sql` (política `isolamento_comunidade`) e tem `comunidade_id`.

---

## Parte A — Cancelar empréstimo (substitui HU17 "Excluir empréstimo")

- Banco: `emprestimo.cancelado_em timestamptz NULL` e `emprestimo.cancelado_por uuid NULL REFERENCES conta(id)`.
  Nada mais é apagado (renovações, aviso e fotos ficam).
- O empréstimo cancelado **deixa de contar para tudo**, como se não existisse (antiga RN61): status do
  objeto (RN10, inclusive o "último encerramento" que dá Extraviado), bloqueio do contato (RN20), última
  devolução da RN16, sobreposição de retroativo, painel (RN44), "Peguei emprestado" (some da área de quem
  pegou), checagem "objeto/contato com empréstimo em aberto" na exclusão de objeto e contato, opções do novo
  empréstimo. Ele **só aparece** no histórico do objeto e na lista de empréstimos quando o filtro
  "Cancelado" está marcado.
- Pode cancelar qualquer empréstimo, em aberto ou encerrado (como a antiga RN60). Permissão: a mesma
  operação `excluir` do módulo `emprestimos` (no banco continua `excluir`; na tela de Permissões, o rótulo
  da coluna para empréstimos passa a ser "Cancelar"— ver Parte A frontend).
- Endpoint: `POST /emprestimos/{id}/cancelamento` (sem corpo) → 200 com o item do empréstimo (mesmo formato
  de `GET /emprestimos/{id}`). Já cancelado → 409 `"Este empréstimo já foi cancelado"`. Outra conta /
  comunidade → 404 `"Empréstimo não encontrado"`. **`DELETE /emprestimos/{id}` é removido** (405/404).
- Item do empréstimo (`_item`): para cancelado, `situacao = "Cancelado"`, `situacao_filtro = "Cancelado"`,
  `cancelado_em` (ISO, sempre presente no item: null se não cancelado), `texto_prazo = null`,
  `texto_lista = "<data limite dd/mm/aaaa> — cancelado em <dd/mm/aaaa (Brasília)>"`, todas as `acoes`
  false, `aviso_devolucao = null`. Nova ação `acoes.cancelar` = não cancelado. O campo
  `confirmacao_exclusao` é trocado por `confirmacao_cancelamento`:
  `"Cancelar o empréstimo de {objeto} para {contato}? Ele continua no histórico do objeto, marcado como cancelado, e deixa de contar para o status do objeto, os prazos e o painel."`
- Ações sobre cancelado (renovar, devolução, não devolução, observação, confirmar/recusar aviso, informar
  devolução pela área Peguei emprestado) → recusadas com as mensagens que já existem para "encerrado"
  (ou 404 na área Peguei emprestado, já que ele some dela).
- Lista `GET /emprestimos?situacao=`: valores válidos `Vigente, Atrasado, Encerrado, Cancelado`; inválido →
  `"Situação inválida: use Vigente, Atrasado, Encerrado ou Cancelado"`. Sem filtro (ou vazio) = Vigente +
  Atrasado + Encerrado (cancelados **não** entram; resposta `filtros` lista esses três).
- Histórico do objeto `GET /objetos/{id}/historico`: inclui cancelados, com `situacao: "Cancelado"`,
  `cancelado_em`, `aberto: false`, `houve_atraso: false`. Todos os itens ganham `cancelado_em`.
- Python: `Situacao.CANCELADO = "Cancelado"` e `SituacaoFiltro.CANCELADO = "Cancelado"`;
  `DatasEmprestimo.cancelado: bool = False`; `situacao()` devolve CANCELADO primeiro.

### Parte A — frontend

- Detalhe do empréstimo: botão "Cancelar empréstimo" (classe `perigo`) quando `acoes.cancelar`; modal de
  confirmação título "Cancelar empréstimo", texto de `confirmacao_cancelamento`, botão "Cancelar empréstimo"
  (o botão de fechar do modal continua "Voltar"/o que já existe). Após confirmar, recarrega o detalhe (fica na
  tela, agora com a tag "Cancelado"), não navega para fora.
- Lista de empréstimos: nova opção de filtro "Cancelado", desmarcada por padrão.
- `TagSituacao`: "Cancelado" com estilo neutro/riscado (cinza).
- Histórico do objeto: item cancelado mostra a tag "Cancelado" e "Cancelado em dd/mm/aaaa".
- Permissões: no módulo Empréstimos, a coluna `excluir` aparece como "Cancelar" (nos outros módulos continua "Excluir").

---

## Parte B — Objetos da comunidade (vitrine)

`GET /comunidade/objetos?situacao=&categoria=&busca=` — qualquer conta com acesso à comunidade
(`comunidade_atual`: membro ou admin aprovado, ou a plataforma). **Não** depende das permissões do módulo
objetos. Só objetos de contas com participação **Aprovada** na comunidade (suspenso/pendente não aparece),
inclusive os de quem pede (marcados `seu: true`). Ordem: `lower(nome)`, `criado_em`.

- `situacao` repetível: `Disponível`, `Emprestado`, `Extraviado`; sem filtro = os três; inválido → 422
  `"Situação inválida: use Disponível, Emprestado ou Extraviado"`. `categoria` e `busca` como em `/objetos`.
- Resposta: `{ itens, mensagem, categorias }`; lista vazia: `"Nenhum objeto na comunidade"`; com filtro/busca
  sem resultado: `"Nenhum objeto encontrado para a busca e os filtros escolhidos"`.
- Item:
  ```json
  { "id", "nome", "categoria", "estado_conservacao", "observacao", "foto_atualizada_em",
    "dono": { "conta_id", "username" }, "seu": false,
    "status": "Disponível|Emprestado|Extraviado",
    "volta_ate": "2026-11-17" | null,      // data limite do empréstimo em aberto (só Emprestado)
    "atrasado": false,
    "meu_pedido": { "id", "situacao": "Pendente|Aprovado|Recusado|Cancelado", "pedido_em" } | null, // o mais recente de quem pede
    "pode_pedir": true }                   // não é seu, não Extraviado, sem pedido Pendente seu e quem pede participa (Aprovada)
  ```
  **Nunca** inclui nome do contato, datas do empréstimo além de `volta_ate`, nem dados do contato.
- Foto: `GET /comunidade/objetos/{id}/foto` (mesmo tratamento/cabeçalhos da foto do objeto; objeto de conta
  não aprovada ou de outra comunidade → 404 `"Objeto não encontrado"`; sem foto → 404 `"Foto não encontrada"`).
- `/objetos` (a tela do próprio dono) ganha o mesmo filtro `situacao` repetível (mesmas regras/mensagem).

### Parte C — Pedidos "Quero pegar"

Tabela `pedido_emprestimo` (`id uuid pk default gen_random_uuid()`, `comunidade_id`, `objeto_id` FK objeto
ON DELETE CASCADE, `conta_id` FK conta (quem pede), `situacao` enum `situacao_pedido`
('Pendente','Aprovado','Recusado','Cancelado') default 'Pendente', `pedido_em timestamptz default now()`,
`respondido_em timestamptz`), RLS. Índice único parcial: um `Pendente` por (objeto_id, conta_id).

- `POST /comunidade/objetos/{id}/pedidos` → 201 com o pedido (`{id, situacao, pedido_em, objeto:{id,nome}}`).
  Recusas: objeto próprio → 422 `"Você não pode pedir o seu próprio objeto"`; Extraviado → 422
  `"Objeto extraviado não pode ser pedido"`; já tem Pendente → 409 `"Você já tem um pedido em aberto para este objeto"`;
  quem pede não participa (plataforma sem participação) → 403 `"Você não tem permissão para esta ação"`;
  objeto fora do alcance da vitrine → 404 `"Objeto não encontrado"`. Disponível e Emprestado podem ser pedidos.
- `GET /pedidos/meus` → `{itens}`: pedidos de quem pede na comunidade, mais recente primeiro; item
  `{id, situacao, pedido_em, respondido_em, objeto:{id,nome,categoria,foto_atualizada_em,status,volta_ate}, dono:{username}}`.
- `POST /pedidos/{id}/cancelamento` (quem pediu) → 200 pedido; só Pendente, senão 409
  `"Só um pedido pendente pode ser cancelado"`; pedido de outro → 404 `"Pedido não encontrado"`.
- `GET /pedidos/recebidos?situacao=Pendente&objeto=<id>&conta=<id>` — o dono (e o admin com `?conta=`,
  usando `exigir_permissao("objetos","consultar")` e `filtro_conta("o.conta_id")`): pedidos dos objetos da conta;
  `situacao` opcional (sem = todas); `objeto` opcional. Ordem: `pedido_em` crescente (ordem de chegada).
  Item `{id, situacao, pedido_em, respondido_em, solicitante:{username}, objeto:{id,nome,categoria,foto_atualizada_em,status,volta_ate}}`.
  Pedidos de quem não está mais Aprovado na comunidade não aparecem.
- `POST /pedidos/{id}/aprovacao` e `POST /pedidos/{id}/recusa` — dono/admin (`exigir_permissao("objetos","editar")`,
  `pode_agir_na_conta` do dono do objeto) → 200 pedido; só Pendente, senão 409 `"Este pedido já foi respondido"`.
  Aprovar **não** cria empréstimo: o dono registra o empréstimo como hoje, ao entregar. Aprovar um não recusa os outros.
- O pedido não bloqueia a renovação (antiga RN19 continua fora).

### Partes B e C — frontend

- Menu lateral: "Objetos da comunidade" (`/comunidade`, ícone `objetos`), logo depois de "Objetos", visível para
  qualquer conta com comunidade escolhida (não depende de módulo).
- Tela `/comunidade` (`telas/comunidade/ObjetosComunidade.tsx`): título "Objetos da comunidade"; filtros:
  caixas de situação (Disponível, Emprestado, Extraviado — todas marcadas ao abrir), categoria (select) e busca;
  grade de cartões: foto (ou ícone da categoria, reutilizar `FotoObjeto` com a URL da vitrine), nome,
  categoria, "de {username}" ou "Seu objeto", tag de situação, "Volta até dd/mm/aaaa" (+ " (atrasado)"),
  observação (se houver). Ações: `pode_pedir` → botão "Quero pegar"; `meu_pedido.situacao === 'Pendente'` →
  texto "Pedido enviado" + botão "Cancelar pedido"; `Aprovado` → "Pedido aprovado — combine com o dono";
  `Recusado` → "Pedido recusado" (e o botão "Quero pegar" volta se `pode_pedir`).
  Seção recolhível "Meus pedidos" no topo, com `GET /pedidos/meus`.
- Início: seção "Pedidos para os seus objetos" (só se houver pendentes; `GET /pedidos/recebidos?situacao=Pendente`
  com a conta de trabalho) com cartão: objeto, "{username} quer pegar", data do pedido, botões "Aprovar" e "Recusar".
- Detalhe do objeto (`Objeto.tsx`): seção "Pedidos" com `GET /pedidos/recebidos?objeto=<id>` (todas as situações),
  aprovar/recusar nos pendentes.
- Tela "Objetos" do dono: filtro por situação (mesmas caixas, todas marcadas).
- Responsivo até 360px; sem setState síncrono em useEffect (lint); testes Vitest com `apiFalsa`/`montarLogado`.
