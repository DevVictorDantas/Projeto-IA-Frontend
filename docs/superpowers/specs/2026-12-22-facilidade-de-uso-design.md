# Facilidade de uso — pedido vira empréstimo, legenda de situações e ajuda por perfil (22/12/2026)

Origem: avaliação de usabilidade de 22/12. O dono pediu "pode fazer tudo" sobre as 4 recomendações.
O item 4 (teste com pessoas) não é código: vira um roteiro em `backend/TESTE-USABILIDADE.md`.

## Por quê

Quem chega de fora (quem pede, convidado, membro novo, administrador) trava em pontos que o dono não
percebe. O maior deles: o pedido aprovado não leva a lugar nenhum. Depois de aprovar, o dono precisa
cadastrar o contato, gerar e mandar um código de convite e registrar o empréstimo à mão.

## Abordagens consideradas (item 1)

- **A — Registrar empréstimo a partir do pedido aprovado, com contato criado e já ligado (escolhida).**
  Quem pediu já tem conta e é membro aprovado da comunidade, então o sistema já sabe quem é. Não precisa
  de código de convite.
- B — Aprovar já cria o empréstimo na hora. Foi descartada: o dono aprova antes de entregar, e a data e o
  prazo podem mudar na retirada.
- C — Só um atalho para o "Novo empréstimo" comum. Foi descartada: continua exigindo o contato e o
  convite, que são justamente o atrito.

## 1. Pedido aprovado → "Registrar empréstimo"

### Banco (`db/schema.sql`, idempotente)

- `pedido_emprestimo.emprestimo_id uuid` (nulo) liga o pedido ao empréstimo gerado.
  - FK composta `(emprestimo_id, comunidade_id) → emprestimo (id, comunidade_id) ON DELETE SET NULL (emprestimo_id)`,
    no mesmo padrão das outras FKs compostas do arquivo.
  - Se `emprestimo` ainda não tiver `UNIQUE (id, comunidade_id)`, acrescentar no mesmo padrão.

### API

`POST /pedidos/{pedido_id}/emprestimo`, que retorna 201.

- **Permissão:** `exigir_permissao("emprestimos", "cadastrar")` e `acesso.pode_agir_na_conta(dono do objeto)`.
  Vale para o dono e para quem trabalha na conta dele.
- **Corpo** (`extra=forbid`), igual ao do `POST /emprestimos`, sem objeto e sem contato:
  `{ "prazo_dias"?: int|str, "data_emprestimo"?: "AAAA-MM-DD", "observacao"?: str }`.
  - `prazo_dias` ausente ou nulo assume `pedido.dias`.
  - Se o pedido for antigo e não tiver `dias`, segue a validação normal ("prazo obrigatório").
  - `data_emprestimo` ausente assume hoje (RN15).
- **Ordem de checagem:**
  1. **404** "Pedido não encontrado": não existe, é de outra comunidade ou a conta não pode agir no dono.
  2. **409** "Só um pedido aprovado pode virar empréstimo": situação diferente de `Aprovado`.
  3. **409** "Este pedido já virou empréstimo": já tem `emprestimo_id` de um empréstimo **não cancelado**.
     Se o empréstimo ligado foi cancelado, pode registrar de novo, e o `emprestimo_id` é trocado.
  4. **409** "Quem pediu não participa mais da comunidade": a participação de quem pediu não é `Aprovada`.
  5. Validação do empréstimo, com as mesmas regras e mensagens do `POST /emprestimos`: RN05 (disponível),
     RN16, RN20 (contato com atraso bloqueia), datas e prazo, observação. Retorna 422 com a lista de erros.
- **Contato:**
  - Procura o contato do dono nesta comunidade com `conta_ligada_id = quem pediu`. O índice
    `contato_ligacao_unica_comunidade` garante que há no máximo um.
  - Se não existir, cria um com `nome = left(apelido_efetivo(quem pediu), 100)`, `conta_id = dono` e
    `conta_ligada_id = quem pediu`, sem telefone e sem e-mail (D82: os dados da conta não passam ao dono).
  - O gatilho `espelhar_ligacao` já dá a quem pediu o acesso a "Peguei emprestado".
  - Se a validação do passo 5 falhar, **nada fica gravado**: nem contato, nem empréstimo, nem `emprestimo_id`.
    Testar isso.
- **Reaproveitamento:** extrair o miolo do `registrar` de `rotas/emprestimos.py` para uma função usada
  pelas duas rotas, sem duplicar as regras. Os avisos de WhatsApp continuam iguais
  (`avisos_whatsapp.emprestimo_registrado`).
- **Resposta 201:** `{ "emprestimo": <mesmo JSON do POST /emprestimos>, "contato_criado": bool }`.
- Não mexe nos outros pedidos do mesmo objeto. Eles continuam como estão (RN da aprovação).

### Leituras de pedido

`GET /pedidos/recebidos`, `GET /pedidos/meus` e as respostas de aprovar, recusar e cancelar ganham:

- `"emprestimo": { "id": uuid } | null`. É `null` quando não há empréstimo ligado ou quando o ligado está cancelado.

### Tela (frontend)

- **`PedidosRecebidos.tsx`:**
  - Pedido `Aprovado` com `emprestimo === null`, para quem pode cadastrar empréstimos: botão
    **"Registrar empréstimo"**.
  - Com `emprestimo`: link **"Ver empréstimo"** para `/emprestimos/{id}`, e o texto "Empréstimo registrado".
  - Ao **aprovar** com sucesso, abre na hora o modal de registrar. O dono pode fechar e fazer depois.
- **Modal "Registrar empréstimo — <objeto>"** (`ModalFormulario`):
  - Frase: "Para <username>. Se ainda não estiver nos seus contatos, entra automaticamente, já ligado à
    conta — sem código de convite."
  - Campos:
    - Data do empréstimo: padrão hoje.
    - Prazo em dias: padrão `pedido.dias`.
    - Observação: opcional.
  - A prévia da data limite usa o `GET /emprestimos/previa` (como o `ModalNovoEmprestimo`).
  - Botões "Voltar" e "Registrar empréstimo".
  - Erros pelo `ListaErros`.
  - No sucesso, fecha, recarrega a lista e mostra "Empréstimo registrado para <username>." com o link
    "Ver empréstimo".
- **`ObjetosComunidade.tsx`, em "Meus pedidos":**
  - `Aprovado` com `emprestimo`: "Emprestado para você", com link para a área Peguei emprestado
    (a rota que já existe).
  - `Aprovado` sem `emprestimo`: "Aprovado — combine a retirada com <dono>".

## 2. Vocabulário de situação

A conferência mostrou que o vocabulário é mais coerente do que a avaliação sugeriu:

- as etiquetas já mostram "Vigente" (o `Ativo` interno não aparece);
- "em aberto" é usado como guarda-chuva para Vigente e Atrasado.

O que falta é dizer isso ao usuário. Por isso não mudamos palavras, só acrescentamos uma legenda.

- **Emprestei (`Emprestimos.tsx`):** uma linha discreta (`nota`) junto do filtro de situação:
  "**Em aberto** = Vigente ou Atrasado. **Encerrado** = Devolvido ou Não devolvido. **Cancelado** =
  registrado por engano."
- **Peguei emprestado:** a mesma legenda, sem a parte de Cancelado (quem pegou não vê cancelados).
- **"Vigente (tolerância)":** ganha `title` ou texto de ajuda "Passou da data limite, mas ainda dentro dos
  dias de tolerância". Isso fica no `TagSituacao`.

## 3. Ajuda por perfil

- **Membro de comunidade (não pessoal), no `PrimeirosPassos`:** acrescentar a etapa
  **"Veja o que a comunidade empresta"**, com o link "Ir para Explorar comunidade".
  - `feita` quando há pelo menos um pedido em `GET /pedidos/meus`.
  - Entra como etapa 1 e renumera as demais.
  - Só em comunidade não pessoal e só se a conta tem acesso à vitrine. Usar a mesma regra que mostra o
    menu "Explorar comunidade".
- **Convidado, em "Peguei emprestado":** um cartão **"Como funciona"** com "Ocultar", que fica guardado no
  `localStorage` por conta e comunidade, no mesmo padrão do Primeiros passos. O texto:
  > Aqui aparece o que você pegou emprestado de quem te convidou. Quando devolver, toque em
  > "Informar devolução" — o dono confirma do lado dele. O prazo e os avisos de atraso aparecem em cada
  > empréstimo.
  >
  > (ajustar o texto aos botões reais da tela)
- **Telas de administração:** uma frase `nota` no topo de cada tela, sem repetir notas que já existem.
  - Membros: "Aprove quem pediu para entrar, mude o papel ou suspenda quem não deve mais participar."
  - Permissões: "Escolha o que cada membro pode fazer em cada área. Quem trabalha na conta de outro
    membro age em nome dele."
  - Comunidades: "Crie comunidades e indique quem administra cada uma."
  - Contas: "Todas as contas da plataforma. Desativar impede a entrada sem apagar o histórico."
  - Datas não úteis / Configurações: conferir se já há frase; se não houver, uma linha dizendo que as
    datas não úteis empurram o vencimento.
  - **"Trabalhando na conta" (`Casca.tsx`):** dica curta junto do seletor, por exemplo
    "Você está agindo em nome de <conta>."
  - Ajustar os textos ao que cada tela realmente faz (ler a tela antes).

## 4. Roteiro de teste de uso

`backend/TESTE-USABILIDADE.md`: perfis, tarefas sem explicação, o que observar e uma folha de anotação.
Escrito pelo agente principal.

## Fora do escopo

- Mudar o código de convite manual para quem **não** pediu pela vitrine.
- Trocar palavras de situação no banco ou na API.

## Divisão

- **Backend:**
  - schema, rota, leituras e testes (novo `tests/test_pedido_vira_emprestimo.py`);
  - `backend/CLAUDE.md` e contrato no `frontend/CLAUDE.md` (seção de pedidos).
- **Frontend:**
  - itens 1, 2 e 3 da tela, com testes;
  - `frontend/CLAUDE.md` (telas).
- **Principal:** espec (`backend/espec.md` + cópia em `frontend/docs/espec.md`), roteiro de teste e verificação final.

## Revisão (22/12/2026, pedido do dono): aprovar já cria o empréstimo

O dono pediu que aprovar já registre o empréstimo, sem um segundo clique. Isso substitui a D63/D84 nesse ponto.

### API

`POST /pedidos/{id}/aprovacao` passa a aceitar o corpo **opcional** `{prazo_dias?, data_emprestimo?, observacao?}`,
com `extra=forbid` e as mesmas regras do `POST /pedidos/{id}/emprestimo`. Na mesma transação, ela:

1. confere as mesmas condições de hoje: 404 e "Este pedido já foi respondido" (409);
2. confere "Quem pediu não participa mais da comunidade" (409);
3. acha ou cria o contato ligado;
4. grava o empréstimo com `gravar_emprestimo`: data padrão hoje, prazo padrão `pedido.dias`;
5. marca o pedido como Aprovado, com `emprestimo_id`.

Comportamento:

- Se qualquer regra recusar, o pedido **continua Pendente** e nada é gravado. Por exemplo:
  - objeto emprestado ou extraviado: "Este objeto não está disponível para empréstimo";
  - RN20;
  - pedido antigo sem `dias` e sem prazo no corpo: "O prazo deve ser de pelo menos 1 dia" ou a mensagem de prazo obrigatório que a validação já dá.
- A resposta é o pedido (`_pedido_json`, com `emprestimo: {id}`), mais `contato_criado`.
- A recusa não muda.
- Os outros pedidos Pendentes do mesmo objeto continuam Pendentes. Não dá para aprová-los enquanto o objeto estiver emprestado.
- `POST /pedidos/{id}/emprestimo` continua existindo, só para pedido Aprovado sem empréstimo não cancelado:
  pedidos aprovados antes desta mudança, ou com o empréstimo cancelado.

### WhatsApp

Na aprovação que cria o empréstimo, quem pediu recebe **uma** mensagem:

> Seu pedido para pegar <objeto> foi aprovado por <dono>. O empréstimo começa hoje: devolver até DD/MM/AAAA.

- Se a data do empréstimo não for hoje, a mensagem diz "começa em DD/MM/AAAA".
- A mensagem usa o rodapé de sempre e o link para `/peguei-emprestado/{id}`.
- O dono recebe a mensagem de sempre, "Empréstimo registrado: …".
- Quem pegou **não** recebe também o "registrou no Empresta Aí que te emprestou".

### Tela

- **"Aprovar"** abre a confirmação "Aprovar e emprestar — <objeto>":
  - frase: "Para <username>. O empréstimo começa hoje e entra nos seus empréstimos. Se ainda não estiver nos seus contatos, entra automaticamente, já ligado à conta — sem código de convite.";
  - campo "Prazo em dias", com padrão `pedido.dias`, obrigatório quando o pedido não tem dias;
  - a prévia da data limite;
  - botões "Voltar" e "Aprovar e emprestar".

  Data e observação não entram na janela: a data é sempre hoje, e a observação pode ser editada depois no empréstimo.
  No sucesso, o aviso diz "Pedido aprovado. Empréstimo registrado para <username>.", com o link "Ver empréstimo".
- **Objeto com `status` diferente de "Disponível"** (o pedido traz `objeto.status`): o "Aprovar" não aparece. No lugar, aparece a nota "Dá para aprovar quando o objeto voltar.", e o "Recusar" continua.
- **"Registrar empréstimo"** e a janela atual continuam só para pedido Aprovado sem `emprestimo`.
- Some a abertura automática do modal de registrar depois de aprovar.
