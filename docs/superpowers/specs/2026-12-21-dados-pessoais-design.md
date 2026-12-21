# Dados pessoais da conta (nome completo, apelido e CPF) — desenho

Data: 21/12/2026. Pedido do dono, decidido na conversa.

## Por quê

Hoje a conta só tem e-mail, nome de usuário e telefone. O nome que o dono vê de quem pegou emprestado é o nome que ele digitou no contato ("Ana"). O dono quer que cada pessoa mantenha os próprios dados e que, quando o contato estiver ligado à conta dela (pelo código de convite), o nome que ela escolheu passe a aparecer para quem lhe emprestou.

## Objetivos

- A conta ganha **nome completo** (obrigatório no criar conta), **apelido** (opcional) e **CPF** (opcional, ainda sem uso).
- A própria conta edita os três em "Minha conta", no cartão "Dados pessoais".
- Contato **ligado** a uma conta **com nome completo**: as telas do dono mostram o apelido da conta (ou o primeiro nome) e, no detalhe, o nome completo; o nome que o dono digitou fica guardado ("cadastrado como …") e volta se a ligação for desfeita.

## Fora (não fazer)

- E-mail, telefone e observação do contato continuam os do dono; o e-mail e o telefone da conta nunca aparecem para outra pessoa (o dono preferiu não ter a caixa "mostrar meu e-mail e telefone").
- Nome de usuário e e-mail não mudam em "Minha conta".
- CPF não liga contato a conta (continua o código de convite) e nunca aparece para outra pessoa: nem dono do contato, nem administrador da comunidade, nem plataforma (tela Contas), nem WhatsApp.
- Contato não ligado (empréstimo avulso) não muda: não há como saber de quem é sem o convite.
- `POST /contas` (plataforma) não ganha campos; a conta criada pela plataforma preenche em "Minha conta".
- "Peguei emprestado" não muda (RN88: quem pegou não vê o nome que o dono deu ao contato).

## Abordagens consideradas

1. **Mostrar o nome da conta, guardar o do dono (escolhida).** Calculado na leitura; nada é sobrescrito; desfeita a ligação, volta o nome do dono.
2. Sobrescrever `contato.nome` ao ligar e a cada mudança: apaga o que o dono escreveu, sem volta.
3. Só nome completo, sem apelido: comprido demais para listas, cartões e mensagens. O dono pediu o apelido.

## Regras (vão para a espec)

- **RN141 — Dados pessoais da conta.** Nome completo: obrigatório no criar conta (os 3 modos), de 3 a 100 caracteres depois de tirar os espaços das pontas; "Informe o nome completo" (vazio) e "O nome completo deve ter entre 3 e 100 caracteres". Apelido: opcional, até 30 caracteres; vazio = sem apelido; "O apelido deve ter até 30 caracteres". Em "Minha conta" a pessoa edita nome completo e apelido; nome completo enviado vazio → "Informe o nome completo" (não dá para apagar). Contas antigas ficam sem nome completo até preencher. **Apelido efetivo** = apelido, ou a primeira palavra do nome completo.
- **RN142 — Nome do contato ligado.** Se o contato está ligado a uma conta com nome completo, em tudo que o dono vê (contatos, empréstimos, Início/painel, histórico do objeto, status "Emprestado para …", seleção de contato no novo empréstimo, textos prontos como `confirmacao_cancelamento`, avisos do WhatsApp para o dono) o nome do contato é o apelido efetivo da conta; o detalhe mostra também o nome completo. O nome digitado pelo dono continua gravado, é o que se edita no contato e volta a valer se a ligação for desfeita ou se a conta não tiver nome completo. Ordenação por esse nome exibido.
- **RN143 — CPF.** Opcional no criar conta e em "Minha conta" (pode apagar). Aceito com ou sem pontuação; guardado só com os 11 dígitos; dígitos verificadores conferidos; todos os dígitos iguais é inválido; "CPF inválido". Único entre as contas: "Este CPF já está em uso por outra conta" (409). Só a própria conta o vê (na tela, mascarado `***.456.789-**`, inteiro só no campo ao editar).
- **Revisões:** a linha de 2.2 "O dono ver dados da conta de quem pegou emprestado…" passa a "…além do nome completo e do apelido da conta ligada (RN142)"; RN77/RN126 ganham os campos; matriz de papéis. HU41 "Manter meus dados pessoais". D81 (apelido + nome mostrado, não sobrescrito), D82 (CPF opcional e guardado, sem uso por enquanto, privacidade).

## Contrato da API

### Banco (`db/schema.sql`, idempotente)

- `ALTER TABLE conta ADD COLUMN IF NOT EXISTS nome_completo text`, `apelido text`, `cpf text`, com CHECKs (nulo ou: nome 3–100 após `btrim`; apelido 1–30 após `btrim`; cpf `^[0-9]{11}$`) e índice único parcial `conta_cpf_unico ON conta (cpf) WHERE cpf IS NOT NULL`.
- Gravar nome e apelido já sem espaços nas pontas.

### Sessão — `POST /auth/entrar`, `GET /auth/eu`, `PATCH /auth/eu`

`conta` ganha `nome_completo: string | null`, `apelido: string | null` (o gravado, não o efetivo) e `cpf: string | null` (11 dígitos; só da própria conta).

### `POST /auth/criar-conta`

Novos campos: `nome_completo` (obrigatório nos 3 modos), `apelido?`, `cpf?`. Erros 422 juntos na ordem do formulário: e-mail, nome de usuário, **nome completo, apelido, CPF**, senha, confirmação, comunidade/código. 409 (só sem erros 422): e-mail e/ou nome de usuário já usados e **"Este CPF já está em uso por outra conta"**, juntos em `erros`.

### `PATCH /auth/eu`

Aceita também `nome_completo?`, `apelido?`, `cpf?` (só os enviados mudam; `extra="forbid"` continua). Apelido vazio = `null`; CPF vazio = `null`. Erros 422 juntos (com os do telefone): "Informe o nome completo", "O nome completo deve ter entre 3 e 100 caracteres", "O apelido deve ter até 30 caracteres", "CPF inválido". 409 "Este CPF já está em uso por outra conta" (o 409 do telefone continua).

### Contatos — `GET /contatos`, `GET /contatos/{id}`, respostas de `POST`/`PUT`

- `nome` = **nome exibido** (RN142).
- Novo `nome_cadastrado` = o nome digitado pelo dono (sempre preenchido; é o valor do campo ao editar).
- Novo `nome_completo` = nome completo da conta ligada, ou `null` (contato não ligado ou conta sem nome completo).
- `PUT`/`POST` continuam recebendo `nome` = o nome do dono.

### Empréstimos

- `contato` do item (lista, detalhe, respostas das ações) = `{id, nome, nome_cadastrado, nome_completo}`, com os mesmos significados (contato excluído: `nome` "Contato removido", os outros `null`).
- Textos prontos (`texto_lista` se tiver nome, `confirmacao_cancelamento`, painel, `status_texto` do objeto, histórico, `/emprestimos/opcoes` → `contatos[].nome`) usam o nome exibido.

### WhatsApp

Avisos para o **dono** que citam quem pegou usam o nome exibido. Avisos para quem pegou não mudam.

## Frontend

- `sessao`: tipo `Conta` com `nome_completo`, `apelido`, `cpf`.
- **CriarConta**: campos "Nome completo" (obrigatório), "Apelido" (opcional; dica "Como você quer ser chamado. Sem apelido, usamos o primeiro nome.") e "CPF" (opcional; dica "Opcional. Só você vê."), nos 3 modos, na ordem do contrato (depois do nome de usuário).
- **Minha conta**: cartão "Dados pessoais" (formulário próprio, `PATCH /auth/eu` com `{nome_completo, apelido, cpf}`, `semComunidade: true`, depois `atualizarConta` e "Dados salvos"); conta sem nome completo mostra um aviso curto pedindo para preencher. O cartão da esquerda mostra o nome completo (se houver), o usuário, o e-mail, o telefone e o CPF mascarado `***.456.789-**`.
- **Casca** (cartão da conta no rodapé do menu): mostra o apelido efetivo quando houver nome completo; senão o nome de usuário.
- **Contatos**: lista mostra `nome`; com `nome_completo`, mostra abaixo o nome completo e "cadastrado como <nome_cadastrado>" (quando diferente do `nome`). `ModalContato` edita `nome_cadastrado` (cai para `nome` se faltar).
- **Detalhe do empréstimo**: com `contato.nome_completo`, mostra o nome completo e "cadastrado como …" junto do contato.
- Utilitário `util/cpf.ts`: `mascararCpf("12345678909")` → `***.456.789-**`; `formatarCpf` → `123.456.789-09` (valor do campo ao editar).

## Divisão do trabalho

- **Backend** (subagente): banco, validações (`app/nucleo/validacoes.py`: CPF), rotas e consultas, WhatsApp, testes (inclusive isolamento: o nome da conta só aparece em contato ligado, nunca o e-mail/telefone/CPF; contato de outra comunidade não muda).
- **Frontend** (subagente): telas, tipos, testes com `apiFalsa`.
- **Espec e documentação** (Claude principal): `espec.md` (+ cópia), os dois `CLAUDE.md`.
