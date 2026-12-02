# Comunidades (parte 1 do marketplace) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Comunidades independentes num banco só: conta com participação (pendente/aprovada/suspensa) em várias comunidades, papéis plataforma / administrador da comunidade / membro, isolamento por código + Row-Level Security, e migração dos dados atuais.

**Architecture:** Toda tabela de dados ganha `comunidade_id` com `DEFAULT` lido da variável de sessão `app.comunidade_id` e política RLS (`FORCE`) que só deixa ver/gravar linhas dessa comunidade. A dependência de acesso lê o cabeçalho `X-Comunidade`, confere a participação aprovada e define a variável na transação do pedido. Conta, comunidade e participação são tabelas de plataforma, sem RLS, filtradas no código. O frontend manda `X-Comunidade` em todo pedido, a partir da comunidade escolhida no seletor do menu.

**Tech Stack:** Python 3.14, FastAPI, psycopg2 (SQL puro), PostgreSQL 16 (RLS), pytest; React 19 + TypeScript, React Router, Vitest + Testing Library.

**Spec:** `frontend/docs/superpowers/specs/2026-12-01-comunidades-design.md` (ler inteiro antes de qualquer tarefa).

## Global Constraints

- Dois repositórios Git: `backend/` e `frontend/`. **Decisão do dono: trabalhar direto no `main`, sem branch, e SEM commits nem push** — os commits são feitos pelo dono. Todo passo "Commit" deste plano vira "não commitar; listar os arquivos alterados no relatório da tarefa". Revisões comparam `git diff` / `git status` dos arquivos da tarefa.
- **A API não pode ficar no ar apontando para `empresta_ai` durante o trabalho** (o `--reload` aplicaria o schema novo no banco do dono). Backup em `~/backups/empresta_ai-2026-12-01-antes-comunidades.dump`; cópia para teste manual já criada: `empresta_ai_comunidades`.
- SQL só com parâmetros (`%s`) ou `psycopg2.sql.Identifier`; `tests/test_sql_seguro.py` precisa continuar passando. Busca com `ILIKE` usa `padrao_like()`.
- `schema.sql` idempotente (roda a cada subida da API); valor novo de enum só em `tipos.sql`.
- O RLS precisa valer para o usuário da API (dono das tabelas, sem superusuário nem `BYPASSRLS`): `ENABLE` **e** `FORCE ROW LEVEL SECURITY`.
- Mensagens novas (copiar exatamente):
  - `"Escolha a comunidade"` (criar conta / pedir participação com comunidade vazia, inexistente ou inativa)
  - `"Seu cadastro ainda está aguardando aprovação"` (entrar só com participações pendentes; 401)
  - `"Sua participação nesta comunidade está suspensa. Fale com o administrador da comunidade"` (409)
  - `"É preciso manter pelo menos um administrador na comunidade"` (409)
  - `"É preciso manter pelo menos um administrador da plataforma ativo"` (409)
  - `"Só é possível recusar cadastros pendentes"` (409)
  - `"Informe o nome da comunidade"` (422), `"Já existe uma comunidade com este nome"` (409)
  - `"Escolha a conta em que vai trabalhar"` (422: administrador da plataforma cadastrando numa comunidade em que não participa, sem `?conta=`)
  - Sem permissão / comunidade alheia: o texto atual `"Você não tem permissão para esta ação"` (403). Conta fora da comunidade em `?conta=`: o atual `"Conta não encontrada"` (404).
  - Frontend, após criar conta: `"Cadastro enviado. Aguarde a aprovação do administrador da comunidade <nome>."`
- Commits pequenos por tarefa, mensagem em português, terminando com `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Testes manuais com a API no ar usam um banco **cópia** (`empresta_ai_comunidades`), nunca o `empresta_ai` (o `main` não funciona num banco migrado) nem o `<DB_NAME>_teste`.

## Contrato da API (fixo; backend e frontend trabalham contra ele em paralelo)

- **Cabeçalho `X-Comunidade: <uuid>`** em todas as rotas de dados (`/objetos…`, `/contatos…`, `/emprestimos…`, `/painel`, `/configuracoes…`, `/peguei-emprestado…`), em `/participacoes` (GET, PATCH, DELETE) e em `/permissoes…`. Sem ele, ou sem participação Aprovada numa comunidade ativa (e sem ser plataforma): 403. CORS: `allow_headers` ganha `X-Comunidade`.
- **Conta da sessão** (resposta de `POST /auth/entrar` em `conta`, e de `GET /auth/eu`):
  `{id, email, username, administrador_plataforma: bool, comunidades: [{id, nome, papel: "Administrador"|"Membro", modulos: string[]}], pendentes: [{id, nome}]}`. `comunidades` = participações Aprovadas em comunidades ativas, por nome; para a plataforma, todas as comunidades ativas (papel `"Administrador"` onde não participa). `modulos` = módulos que o papel pode consultar naquela comunidade. Some o campo `perfil`.
- **Entrar:** conta desativada → 401 (RN66, como hoje). Sem comunidades, com pendentes, e não plataforma → 401 `"Seu cadastro ainda está aguardando aprovação"`. Sem comunidades e sem pendentes → 200 normal com `comunidades: []`.
- `GET /comunidades/busca?q=` (**pública**) → `[{id, nome}]`: ativas, nome contém `q` (sem diferenciar maiúsculas), `q` com menos de 3 letras após `trim` → `[]`, no máximo 10, por nome.
- `POST /auth/criar-conta` `{email, username, senha, confirmacao_senha, comunidade_id}` → 201 `{id, email, username, comunidade: {id, nome}}` com participação Pendente, papel Membro. `"Escolha a comunidade"` entra na lista de erros 422 junto com os outros. `tipo`, `codigo_convite` e `perfil` → 422 `"Dados inválidos"`.
- `POST /auth/quero-emprestar` deixa de existir.
- `POST /participacoes` `{comunidade_id}` (logado, sem `X-Comunidade`) → 201 `{comunidade: {id, nome}, situacao: "Pendente"}`; já Pendente ou Aprovada → 200 com a situação atual; Suspensa → 409 (mensagem de suspensa); comunidade inválida → 422 `"Escolha a comunidade"`.
- `GET /participacoes` (admin da comunidade ou plataforma) → `{pendentes: [Item], membros: [Item]}`; `Item = {id, conta_id, username, email, papel, situacao, pedido_em}`; `membros` = Aprovadas e Suspensas, por username.
- `PATCH /participacoes/{id}` `{situacao?: "Aprovada"|"Suspensa", papel?: "Administrador"|"Membro"}` → Item. Papel só muda em participação Aprovada (ou junto da aprovação). Regra do último administrador → 409.
- `DELETE /participacoes/{id}` → 204 (recusa; só Pendente, senão 409).
- `GET /painel` ganha `cadastros_pendentes: int` (0 para quem não é administrador da comunidade).
- **Plataforma** (só `administrador_plataforma`; senão 403):
  - `GET /comunidades` → `[{id, nome, ativa, membros: int, pendentes: int}]`; `POST /comunidades` `{nome}` → 201 `{id, nome, ativa}` (cria as permissões padrão); `PATCH /comunidades/{id}` `{nome?, ativa?}`.
  - `POST /comunidades/{id}/administradores` `{login}` (e-mail ou username) → participação Aprovada papel Administrador (cria ou promove); 404 `"Conta não encontrada"`.
  - `GET /contas` → `[{id, email, username, ativa, administrador_plataforma, criado_em}]`; `POST /contas` `{email, username, senha, comunidade_id, papel}` (participação já Aprovada); `PATCH /contas/{id}` `{ativa?, senha?, administrador_plataforma?}` com a regra do último administrador da plataforma.
- **Permissões:** `GET /permissoes` e `GET`/`PUT /permissoes/{papel}` com papel `Administrador` | `Membro`, na comunidade do `X-Comunidade`; admin da comunidade ou plataforma. Mesmo formato de módulos de hoje.
- `?conta=<id>` continua; só aceita conta com participação Aprovada na comunidade do pedido.

## Review Focus

- **Id de outra comunidade**: `GET/PUT/DELETE` de objeto, contato, empréstimo, foto ou data não útil com id de B, estando em A → 404, e nada muda em B (testar em cada área, Task 4).
- **Cabeçalho forjado**: `X-Comunidade` de uma comunidade em que a conta está Pendente, Suspensa, não participa, ou que foi desativada → 403 (Task 3).
- **Consulta sem filtro**: com a variável de A, `SELECT * FROM objeto` (e demais tabelas) não devolve linhas de B, e `INSERT` com `comunidade_id` de B falha (Task 3).
- **Migração de banco em uso**: banco no formato do `main` com contas Administrador/Dono/Contato, objetos, empréstimos e datas → tudo na "Comunidade inicial", nada perdido, e rodar o schema duas vezes não muda nada (Task 2).
- **Último administrador**: suspender, rebaixar ou (plataforma) desativar o último administrador da comunidade / da plataforma → 409 (Tasks 5 e 6).

## Dependências e paralelismo

```
Task 1 (branch) ─┬─ Task 2 (schema+migração) ─ Task 3 (RLS+acesso) ─┬─ Task 4 (rotas de dados)
                 │                                                  ├─ Task 5 (auth+participações)
                 │                                                  └─ Task 6 (plataforma+permissões)
                 ├─ Task 7 (frontend: sessão+comunidade+seletor) ─┬─ Task 8 (criar conta/entrar)
                 │                                                ├─ Task 9 (Membros+painel)
                 │                                                └─ Task 10 (Comunidades/Contas/Permissões/Minhas comunidades)
                 └─ Task 11 (espec + CLAUDE.md)
Task 12 (verificação final, banco cópia, Chrome) depende de todas.
```

Rodam em paralelo: a trilha do backend (2→3→{4,5,6}), a do frontend (7→{8,9,10}) e a Task 11. Tasks 4, 5 e 6 mexem em arquivos diferentes (`conftest.py` e `seguranca.py` são da Task 3; 4–6 não os alteram, só usam). Tasks 8, 9 e 10 idem (`Casca.tsx`, `apiFalsa.tsx`, `cliente.ts` e `contexto/` são da Task 7).

---

### Task 1: Branches

**Files:** nenhum código.

- [x] **Step 1–3:** (cancelados: sem branch e sem commits, por decisão do dono). O `frontend/` já tem mudanças não commitadas do seletor discreto (`Casca.tsx`, `global.css`), que a Task 7 continua.
- [ ] **Step 4:** Rodar as suítes como linha de base: `cd backend && venv/bin/python -m pytest -q` (esperado: tudo passa) e `cd frontend && npx vitest run` (185 passam).

---

### Task 2: Schema, migração e permissões por comunidade

**Files:**
- Modify: `backend/db/tipos.sql`, `backend/db/schema.sql`, `backend/db/criar_banco.py`
- Create: `backend/tests/legado/tipos.sql`, `backend/tests/legado/schema.sql` (cópias **congeladas** dos arquivos do `main` de hoje: `git show main:db/tipos.sql`, `git show main:db/schema.sql`)
- Test: `backend/tests/test_migracao_comunidades.py`

**Interfaces:**
- Produces (SQL):
  - enums `papel_comunidade ('Administrador','Membro')`, `situacao_participacao ('Pendente','Aprovada','Suspensa')`.
  - `comunidade(id uuid pk, nome text not null, ativa bool not null default true, criado_em)`, índice único `lower(nome)`.
  - `participacao(id uuid pk, conta_id → conta on delete cascade, comunidade_id → comunidade on delete cascade, papel, situacao, pedido_em, decidido_em, decidido_por → conta on delete set null, carnaval_nao_util bool default true, cinzas_nao_util bool default false, corpus_christi_nao_util bool default true)`, único `(conta_id, comunidade_id)`.
  - `conta.administrador_plataforma boolean not null default false`.
  - `comunidade_id uuid not null references comunidade on delete cascade default nullif(current_setting('app.comunidade_id', true), '')::uuid` em: `objeto, objeto_foto, contato, convite_contato, emprestimo, renovacao, aviso_devolucao, emprestimo_foto_devolucao, data_nao_util, ponto_facultativo_ajuste, ponto_facultativo_data, tentativa_convite, permissao_papel`.
  - FKs compostas pai→filho com a mesma comunidade (padrão `contato_id_conta_unico`): `emprestimo`→`objeto`/`contato`; `objeto_foto`→`objeto`; `renovacao`/`aviso_devolucao`/`emprestimo_foto_devolucao`→`emprestimo`; `convite_contato`→`contato`.
  - `permissao_papel(comunidade_id, papel, modulo, cadastrar, consultar, editar, excluir, exclusivo_dono)`, pk `(comunidade_id, papel, modulo)`. A tabela antiga `permissao_perfil` fica, sem uso.
  - função SQL `criar_permissoes_padrao(p_comunidade uuid) returns void` — `INSERT … ON CONFLICT DO NOTHING`: Administrador tudo marcado com exclusivo_dono; Membro os 4 módulos do dono como o padrão Dono de hoje + `peguei_emprestado` cadastrar/consultar, sem exclusivo_dono.
- Produces (Python): `criar_admin_se_faltar()` passa a criar a conta com `administrador_plataforma = true` (checa `WHERE administrador_plataforma`), e participação Aprovada Administrador na comunidade inicial, se ela existir.

- [ ] **Step 1: Teste da migração** em `test_migracao_comunidades.py` (cria e apaga um banco próprio `<DB_NAME>_migracao`, como o `conftest` faz; pula sem PostgreSQL):
  - `test_banco_antigo_vai_para_a_comunidade_inicial`: aplica `tests/legado/tipos.sql` + `schema.sql`; insere conta Administrador `admin`, Dono `victor` (com `cinzas_nao_util = true`), Contato `amigo`; para `victor`: objeto, contato ligado a `amigo`, empréstimo com renovação, `data_nao_util`; e altera `permissao_perfil` do Dono (`excluir=false` em objetos). Depois aplica os novos `tipos.sql` + `schema.sql` (via `criar_tabelas_que_faltam`). Asserts: existe 1 comunidade `"Comunidade inicial"`; 3 participações Aprovadas; `admin` papel Administrador e `administrador_plataforma`; `victor` e `amigo` Membro; participação de `victor` com `cinzas_nao_util = true`; todas as linhas de dados com `comunidade_id` da inicial; `permissao_papel` da inicial com Membro.objetos.excluir = false (copiado do Dono); `contato.conta_ligada_id` intacto.
  - `test_schema_roda_duas_vezes_sem_mudar_nada`: aplica o novo schema duas vezes; contagem de comunidades, participações e permissões igual.
  - `test_rls_ligado_e_forcado`: em `pg_class`, `relrowsecurity` e `relforcerowsecurity` verdadeiros para cada tabela de dados listada acima.
- [ ] **Step 2:** Rodar: `venv/bin/python -m pytest tests/test_migracao_comunidades.py -v` → FAIL.
- [ ] **Step 3:** Implementar no `tipos.sql` (enums) e no fim do `schema.sql`, nesta ordem, tudo idempotente: tabelas novas → coluna da conta → comunidade inicial (só se `NOT EXISTS (SELECT 1 FROM comunidade)` **e** existir alguma conta) → participações das contas sem participação (Administrador → Administrador + `administrador_plataforma = true`; Dono/Contato → Membro; copiar os 3 pontos facultativos da conta) → `ADD COLUMN IF NOT EXISTS comunidade_id` + `UPDATE … SET comunidade_id = <inicial> WHERE comunidade_id IS NULL` + `SET NOT NULL` + `SET DEFAULT` → FKs compostas (`DO $$ … EXCEPTION WHEN duplicate_object`) → `permissao_papel` + cópia da `permissao_perfil` para a inicial (Administrador→Administrador, Dono→Membro) → `criar_permissoes_padrao` para toda comunidade → índices únicos que eram por conta passam a incluir `comunidade_id` onde a unicidade é por comunidade (ex.: datas não úteis da conta) → **por último** `ENABLE`/`FORCE ROW LEVEL SECURITY` e a política `isolamento_comunidade` (`USING` e `WITH CHECK`: `comunidade_id = nullif(current_setting('app.comunidade_id', true), '')::uuid`) em cada tabela de dados (criar a política só se não existir, via `pg_policies`).
- [ ] **Step 4:** Ajustar `criar_admin_se_faltar` (interface acima).
- [ ] **Step 5:** Rodar o teste da Task → PASS. A suíte antiga vai quebrar a partir daqui (as rotas ainda não definem a comunidade); isso é esperado e é resolvido na Task 3.
- [ ] **Step 6:** Commit: `git add db tests/legado tests/test_migracao_comunidades.py && git commit -m "Schema: comunidades, participações, RLS e migração para a comunidade inicial"`.

---

### Task 3: Acesso por comunidade (X-Comunidade + variável do RLS) e fixtures

**Files:**
- Modify: `backend/app/db.py`, `backend/app/seguranca.py`, `backend/app/main.py` (CORS), `backend/app/servicos.py` (`confs_das_contas`), `backend/tests/conftest.py`
- Test: `backend/tests/test_isolamento.py`

**Interfaces:**
- Produces:
  - `app/db.py`: `definir_comunidade(conexao, comunidade_id: UUID) -> None` (executa `SELECT set_config('app.comunidade_id', %s, true)`).
  - `app/seguranca.py`:
    - `PAPEL_ADMIN = "Administrador"`, `PAPEL_MEMBRO = "Membro"`, `CABECALHO_COMUNIDADE = "X-Comunidade"`.
    - `comunidade_atual(conta: ContaAtual, conexao, x_comunidade: Header) -> Comunidade` — dependência: valida a participação Aprovada em comunidade ativa (ou plataforma + comunidade ativa), chama `definir_comunidade`, devolve `Comunidade(id: UUID, nome: str, papel: str, participa: bool)`. Falha → 403.
    - `ComunidadeAtual = Annotated[Comunidade, Depends(comunidade_atual)]`.
    - `Acesso` ganha `comunidade: Comunidade`; `filtro_conta(coluna)` passa a incluir `AND <tabela>.comunidade_id = %s` (deriva a tabela do prefixo da coluna; sem prefixo usa `comunidade_id`); `conta_alvo` → se a plataforma não participa e não há `?conta=`, levanta 422 `"Escolha a conta em que vai trabalhar"`; `admin: bool` (papel Administrador ou plataforma) substitui os `conta["perfil"] == PERFIL_ADMIN`.
    - `exigir_permissao(modulo, operacao)` lê `permissao_papel` por `(comunidade.id, comunidade.papel, modulo)`; `?conta=` só aceita conta com participação Aprovada nessa comunidade (senão 404 `"Conta não encontrada"`).
    - `exigir_plataforma` (substitui `exigir_admin` para contas/comunidades) e `exigir_admin_comunidade` (participações, permissões).
    - `modulos_do_papel(conexao, comunidade_id, papel) -> list[str]`.
  - `app/servicos.py`: `confs_das_contas(cur, conta_ids, comunidade_id)` lê os 3 pontos facultativos da `participacao` da comunidade; `data_nao_util`/`ponto_facultativo_data` já vêm filtradas pelo RLS.
  - `app/servicos.py` (movidas de `contas.py`, para as Tasks 5 e 6 não disputarem o arquivo): `gravar_conta(conexao, email, username, senha) -> dict` (só a conta; mesma validação de duplicidade de hoje) e `gravar_participacao(conexao, conta_id, comunidade_id, papel, situacao) -> dict`.
  - `tests/conftest.py`:
    - fixture `comunidade(banco)` → linha da comunidade `"Comunidade teste"` (com permissões padrão).
    - `criar_conta(email, username, senha, perfil="Dono", ativa=True, comunidade=None, situacao="Aprovada")`: `perfil="Administrador"` → `administrador_plataforma` + papel Administrador; outros → Membro; participação na `comunidade` (fixture) se `comunidade` não for passada; `situacao=None` → sem participação.
    - `entrar_api(login, senha, comunidade_id=None) -> Api`: acrescenta `X-Comunidade` (a passada ou a primeira de `comunidades` da resposta). `Api.comunidade_id` exposto.
    - `banco` limpa `conta` **e** `comunidade` a cada teste (o reset de `permissao_perfil` sai).
    - helper `na_comunidade(banco, comunidade_id)` (context manager: transação com `definir_comunidade`) para testes que inserem direto em tabelas de dados.

- [ ] **Step 1: Testes** em `test_isolamento.py`:
  - `test_consulta_sem_filtro_nao_ve_outra_comunidade`: com dados em A e B (objeto, contato, empréstimo, data não útil), numa transação com `definir_comunidade(A)`, `SELECT count(*)` de cada tabela de dados conta só as linhas de A; sem `definir_comunidade`, conta 0.
  - `test_insert_com_comunidade_de_outra_falha`: com variável A, `INSERT INTO objeto (…, comunidade_id) VALUES (…, B)` → `psycopg2.errors.InsufficientPrivilege` (violação da política).
  - `test_sem_cabecalho_403`, `test_cabecalho_de_comunidade_pendente_403`, `…_suspensa_403`, `…_que_nao_participa_403`, `…_desativada_403`, `test_cabecalho_invalido_403` (texto não-uuid): `GET /objetos` → 403 `"Você não tem permissão para esta ação"`.
  - `test_plataforma_entra_em_qualquer_comunidade`: administrador da plataforma sem participação em B lista `/objetos` de B (vê os de B, não os de A).
  - `test_conta_de_outra_comunidade_em_query_conta_404`: admin de A com `?conta=<membro de B>` → 404 `"Conta não encontrada"`.
- [ ] **Step 2:** Rodar → FAIL.
- [ ] **Step 3:** Implementar as interfaces. Em `main.py`, `allow_headers=["Authorization", "Content-Type", "X-Comunidade"]`.
- [ ] **Step 4:** `venv/bin/python -m pytest tests/test_isolamento.py -v` → PASS.
- [ ] **Step 5:** Commit: `git add app tests && git commit -m "Acesso por comunidade: X-Comunidade, variável do RLS e fixtures"`. (A suíte antiga segue quebrada até as Tasks 4–6; esperado.)

---

### Task 4: Rotas de dados dentro da comunidade

**Files:**
- Modify: `backend/app/rotas/objetos.py`, `contatos.py`, `emprestimos.py`, `painel.py`, `configuracoes.py`, `peguei_emprestado.py`
- Modify tests existentes: `test_acervo.py`, `test_emprestimos.py`, `test_datas_nao_uteis.py`, `test_fotos.py`, `test_convites.py`, `test_peguei_emprestado.py`, `test_aviso_devolucao.py`
- Test (novo): `backend/tests/test_isolamento_rotas.py`

**Interfaces:**
- Consumes: `Acesso.comunidade`, `Acesso.admin`, `filtro_conta`, `confs_das_contas(cur, ids, comunidade_id)`, `definir_comunidade`, fixtures `comunidade`, `criar_conta(…, comunidade=)`, `entrar_api(…, comunidade_id=)`, `na_comunidade`.
- Produces: `GET /painel` com `cadastros_pendentes: int`.

- [ ] **Step 1: Testes novos** em `test_isolamento_rotas.py`, com `victor` em A e `bia` em B, cada um com objeto, contato, empréstimo e data não útil:
  - `test_id_de_outra_comunidade_404` (parametrizado por rota: `GET/PUT/DELETE /objetos/{id}`, `GET /objetos/{id}/historico`, `PUT /objetos/{id}/foto`, `GET/PUT/DELETE /contatos/{id}`, `POST /contatos/{id}/convite`, `GET/PATCH/DELETE /emprestimos/{id}`, `POST /emprestimos/{id}/renovacoes`, `POST /emprestimos/{id}/devolucao`, `PUT/DELETE /configuracoes/datas-nao-uteis/{id}`): `victor` usando ids de `bia` → 404; depois, `bia` confere que nada mudou.
  - `test_listas_so_da_comunidade`: `/objetos`, `/contatos`, `/emprestimos`, `/painel`, `/configuracoes/datas-nao-uteis` de `victor` não trazem nada de B.
  - `test_membro_em_duas_comunidades_ve_uma_de_cada_vez`: `victor` também aprovado em B; com `X-Comunidade` B vê só os dados que cadastrou em B.
  - `test_calendario_por_comunidade`: `victor` em A e B; `PUT /configuracoes/pontos-facultativos` em A não muda o GET em B; data não útil em A não altera a `data_limite` de um empréstimo em B.
  - `test_convite_de_outra_comunidade_invalido`: código gerado em B, usado por conta aprovada em B mas trabalhando em A → 422 `"Código de convite inválido ou expirado"`; trabalhando em B → liga.
  - `test_bloqueio_por_atraso_nao_cruza`: contato de `victor` com atraso em A não bloqueia empréstimo de `victor` em B para outro contato de mesmo nome (RN20 por comunidade).
  - `test_painel_cadastros_pendentes`: admin da comunidade vê `cadastros_pendentes` = número de Pendentes; membro vê 0.
- [ ] **Step 2:** Rodar `test_isolamento_rotas.py` e a suíte antiga → FAIL.
- [ ] **Step 3:** Ajustar as rotas: toda dependência de dados já passa por `exigir_permissao` (que define a variável); trocar `acesso.conta["perfil"] == PERFIL_ADMIN` por `acesso.admin`; `confs_das_contas` recebe `acesso.comunidade.id`; `configuracoes.py` lê/grava os pontos facultativos na `participacao` (conta alvo + comunidade); em `peguei_emprestado.py`, a conexão à parte de `tentativa_convite` chama `definir_comunidade` antes de gravar; a área "Peguei emprestado" usa a comunidade do pedido. Os `INSERT`s não precisam informar `comunidade_id` (vem do `DEFAULT`).
- [ ] **Step 4:** Ajustar os testes existentes listados só no necessário (fixtures novas; inserts diretos dentro de `na_comunidade`). Remover os casos de perfil Contato/`quero-emprestar`/`tipo` que não existem mais (ficam na Task 5).
- [ ] **Step 5:** `venv/bin/python -m pytest -q tests/test_isolamento_rotas.py tests/test_acervo.py tests/test_emprestimos.py tests/test_datas_nao_uteis.py tests/test_fotos.py tests/test_convites.py tests/test_peguei_emprestado.py tests/test_aviso_devolucao.py tests/test_isolamento.py` → PASS.
- [ ] **Step 6:** Commit: `git add app/rotas tests && git commit -m "Rotas de dados isoladas por comunidade"`.

---

### Task 5: Criar conta, entrar e participações

**Files:**
- Modify: `backend/app/rotas/auth.py`, `backend/app/main.py` (incluir router)
- Create: `backend/app/rotas/participacoes.py` (inclui `GET /comunidades/busca`)
- Modify tests: `test_auth.py`, `test_criar_conta.py`, `test_rotas_protegidas.py`; Delete: `test_perfil_contato.py` (o que ainda vale migra para `test_participacoes.py`)
- Test: `backend/tests/test_participacoes.py`

**Interfaces:**
- Consumes: `comunidade_atual`, `exigir_admin_comunidade`, `modulos_do_papel`, `gravar_conta` e `gravar_participacao` (de `app/servicos.py`, Task 3).
- Produces: `resumo_da_sessao(conexao, conta) -> dict` (formato "Conta da sessão" do contrato), usado por `/auth/entrar` e `/auth/eu`.

- [ ] **Step 1: Testes** (`test_participacoes.py`, `test_criar_conta.py`, `test_auth.py`):
  - `test_busca_publica`: sem token; `q="aur"` acha "Residencial Aurora" e "AURORA Tech"; `q="au"` → `[]`; comunidade inativa não aparece; `q="%"` → `[]` (não é curinga); no máximo 10.
  - `test_criar_conta_fica_pendente`: 201 com `comunidade`; entrar → 401 `"Seu cadastro ainda está aguardando aprovação"`.
  - `test_criar_conta_sem_comunidade`: 422 com `"Escolha a comunidade"` junto de `"As senhas não conferem"`; comunidade inativa/inexistente → mesma mensagem.
  - `test_criar_conta_campos_antigos_422`: `tipo`, `codigo_convite` ou `perfil` → 422 `"Dados inválidos"`.
  - `test_entrar_devolve_comunidades`: membro aprovado em A e B → `comunidades` com as duas (por nome), `papel` e `modulos`; `pendentes` com C; sem `perfil`.
  - `test_entrar_sem_participacao`: conta sem nenhuma participação → 200 com `comunidades: []`, `pendentes: []`.
  - `test_plataforma_ve_todas_as_comunidades`.
  - `test_pedir_participacao`: 201 Pendente; de novo → 200 Pendente; aprovado → 200 Aprovada; suspenso → 409 mensagem de suspensa.
  - `test_admin_aprova_recusa_suspende`: admin de A lista pendentes/membros (sem nada de B); aprova → membro entra em A; recusa → 204 e participação some; recusar Aprovada → 409 `"Só é possível recusar cadastros pendentes"`; suspende → `X-Comunidade` A dá 403 para o suspenso; reativa → volta.
  - `test_ultimo_admin_da_comunidade`: suspender ou rebaixar o único admin Aprovado → 409 `"É preciso manter pelo menos um administrador na comunidade"`.
  - `test_admin_nao_ve_outras_comunidades_do_membro`: `GET /participacoes` de A não traz nenhum campo/linha de B.
  - `test_membro_nao_gerencia`: membro em `/participacoes` → 403; admin de A com id de participação de B → 404.
  - `test_quero_emprestar_removida`: `POST /auth/quero-emprestar` → 404/405.
  - `test_rotas_protegidas.py`: lista de públicas passa a ser `POST /auth/entrar`, `POST /auth/criar-conta`, `GET /saude`, `GET /comunidades/busca`.
- [ ] **Step 2:** Rodar → FAIL.
- [ ] **Step 3:** Implementar conforme o contrato.
- [ ] **Step 4:** Rodar os arquivos da Task → PASS.
- [ ] **Step 5:** Commit: `git add app tests && git commit -m "Criar conta com comunidade, entrar e participações"`.

---

### Task 6: Plataforma (comunidades, contas) e permissões por comunidade

**Files:**
- Create: `backend/app/rotas/comunidades.py`
- Modify: `backend/app/rotas/contas.py`, `backend/app/rotas/permissoes.py`, `backend/app/main.py` (router)
- Modify tests: `test_contas.py`, `test_permissoes.py`
- Test: `backend/tests/test_comunidades.py`

**Interfaces:**
- Consumes: `exigir_plataforma`, `exigir_admin_comunidade`, `ComunidadeAtual`, `gravar_conta`/`gravar_participacao` (Task 3), função SQL `criar_permissoes_padrao`.

- [ ] **Step 1: Testes:**
  - `test_criar_comunidade`: plataforma cria "Residencial Aurora" → 201; já existe (outra caixa) → 409 `"Já existe uma comunidade com este nome"`; vazio → 422 `"Informe o nome da comunidade"`; `permissao_papel` da nova tem os padrões; membro/admin de comunidade → 403.
  - `test_desativar_comunidade`: membros dela recebem 403 com `X-Comunidade` dela e ela some da busca e de `comunidades` no login.
  - `test_indicar_administrador`: por e-mail e por username; conta sem participação → criada Aprovada Administrador; Membro Aprovado → promovido; login inexistente → 404 `"Conta não encontrada"`.
  - `test_contas_da_plataforma`: `POST /contas` com `comunidade_id` e `papel` cria conta + participação Aprovada; `PATCH` `administrador_plataforma`; desativar/rebaixar o último administrador da plataforma ativo → 409 `"É preciso manter pelo menos um administrador da plataforma ativo"`; admin de comunidade em `/contas` → 403.
  - `test_permissoes_por_comunidade`: admin de A desmarca `excluir` de objetos para Membro → membro de A recebe 403 ao excluir, membro de B continua excluindo; `GET /permissoes/Contato` → 404 `"Perfil não encontrado"`.
- [ ] **Step 2:** Rodar → FAIL.
- [ ] **Step 3:** Implementar conforme o contrato (perfis `Administrador`/`Membro` em `permissoes.py`, lidos e gravados em `permissao_papel` da comunidade do pedido).
- [ ] **Step 4:** `venv/bin/python -m pytest -q` (**suíte inteira**, inclusive `test_sql_seguro.py`) → PASS.
- [ ] **Step 5:** Commit: `git add app tests && git commit -m "Plataforma: comunidades e contas; permissões por comunidade"`.

---

### Task 7: Frontend — sessão com comunidades, X-Comunidade e seletor

**Files:**
- Modify: `frontend/src/api/cliente.ts`, `src/sessao/contexto.ts`, `src/sessao/SessaoProvider.tsx`, `src/contexto/contaTrabalho.ts`, `src/componentes/Casca.tsx`, `src/estilos/global.css`, `src/Rotas.tsx`, `src/test/apiFalsa.tsx`
- Create: `src/contexto/comunidade.ts`
- Test: `src/api/cliente.test.ts`, `src/componentes/Casca.test.tsx`, `src/sessao/SessaoProvider.test.tsx`

**Interfaces:**
- Produces:
  - `Conta = {id, email, username, administrador_plataforma: boolean, comunidades: ComunidadeDaConta[], pendentes: {id: string; nome: string}[]}`, `ComunidadeDaConta = {id, nome, papel: 'Administrador'|'Membro', modulos: string[]}` (em `sessao/contexto.ts`).
  - `cliente.ts`: `guardarComunidade(id: string | null)`, `lerComunidade(): string | null` (sessionStorage `emprestaAi.comunidade`); `api()` acrescenta `X-Comunidade` quando há comunidade guardada.
  - `contexto/comunidade.ts`: `useComunidade(): {atual: ComunidadeDaConta | null, escolher(id: string): void, admin: boolean}` — `admin` = papel Administrador ou plataforma; começa na guardada, senão na primeira de `conta.comunidades`.
  - `Casca`: menu pelos `modulos` da comunidade atual; itens "Membros" (admin), "Comunidades" e "Contas" (plataforma), "Minhas comunidades" (todos); no rodapé, seletor discreto **"Comunidade"** (se `comunidades.length > 1` ou plataforma) acima de "Trabalhando na conta" (só admin, lista só membros da comunidade — vem de `GET /participacoes`, `membros` Aprovados). Trocar de comunidade: guarda, zera a conta de trabalho, vai para `/` e recarrega os dados.
  - `Rotas`: conta com `comunidades: []` vai para `/minhas-comunidades` (todas as outras rotas redirecionam para lá); rotas novas `/membros`, `/comunidades`, `/minhas-comunidades` (telas das Tasks 9 e 10; nesta Task, componentes provisórios).
  - `apiFalsa`: `COMUNIDADE_A = {id:'cm-a', nome:'Residencial Aurora', papel:'Membro', modulos: TODOS}`; `CONTA_DONO` (membro de A), `CONTA_ADMIN` (plataforma, admin de A), `CONTA_MEMBRO_2C` (A e B), `CONTA_SEM_COMUNIDADE`; `montarLogado` guarda a comunidade inicial; `Pedido` ganha `cabecalhos: Headers`. Remover `CONTA_CONTATO` e o que dependia do perfil Contato ("Quero emprestar") nas telas e testes.
- [ ] **Step 1: Testes:** `cliente.test.ts`: `api` manda `X-Comunidade: cm-a` com comunidade guardada e não manda sem; `Casca.test.tsx`: seletor "Comunidade" aparece com 2 comunidades e não com 1; trocar para B grava `emprestaAi.comunidade`, apaga `emprestaAi.contaTrabalho` e o próximo pedido leva `X-Comunidade: cm-b`; menu segue os `modulos` da comunidade escolhida; "Membros" só para admin; "Comunidades"/"Contas" só para plataforma; conta sem comunidades cai em `/minhas-comunidades`.
- [ ] **Step 2:** `npx vitest run` → FAIL nos testes novos.
- [ ] **Step 3:** Implementar; manter o estilo discreto atual do rodapé (`.lateral .conta .conta-trabalho`), reaproveitando a mesma classe para o seletor de comunidade.
- [ ] **Step 4:** `npx vitest run && npm run build && npx oxlint` → tudo passa.
- [ ] **Step 5:** Commit: `git add src && git commit -m "Sessão com comunidades, X-Comunidade e seletor de comunidade"`.

---

### Task 8: Frontend — criar conta e entrar

**Files:** Modify `src/telas/CriarConta.tsx`, `src/telas/Entrar.tsx`; Test `CriarConta.test.tsx`, `Entrar.test.tsx`.

**Interfaces:** Consumes `GET /comunidades/busca`, `POST /auth/criar-conta`, `POST /auth/entrar` (contrato).

- [ ] **Step 1: Testes:** sem as escolhas "Sou dono"/"Peguei emprestado" nem código de convite; campo "Comunidade" só busca com 3+ letras e mostra até 10 opções; envio leva `comunidade_id`; sucesso volta para `/entrar` com `"Cadastro enviado. Aguarde a aprovação do administrador da comunidade Residencial Aurora."`; sem escolher → a mensagem da API `"Escolha a comunidade"` aparece com as outras; entrar com 401 `"Seu cadastro ainda está aguardando aprovação"` mostra a mensagem e continua na tela.
- [ ] **Step 2:** FAIL → **Step 3:** implementar → **Step 4:** `npx vitest run src/telas/CriarConta.test.tsx src/telas/Entrar.test.tsx` PASS.
- [ ] **Step 5:** Commit: `git add src/telas/CriarConta* src/telas/Entrar* && git commit -m "Criar conta escolhendo a comunidade"`.

---

### Task 9: Frontend — Membros e destaque no painel

**Files:** Create `src/telas/admin/Membros.tsx`, `src/telas/admin/Membros.test.tsx`; Modify `src/telas/Inicio.tsx`, `Inicio.test.tsx`, `src/Rotas.tsx` (só trocar o provisório de `/membros`).

- [ ] **Step 1: Testes:** seções "Cadastros pendentes" (Aprovar/Recusar, com confirmação na recusa) e "Membros" (papel, situação; Suspender/Reativar; Tornar administrador/Tornar membro); 409 mostra a mensagem da API; no Início, admin com `cadastros_pendentes: 2` vê "2 cadastros aguardando aprovação" com link para `/membros`; com 0, nada; membro nunca vê.
- [ ] **Step 2:** FAIL → **Step 3:** implementar (tabelas viram cartões até 760 px, como as outras telas) → **Step 4:** PASS.
- [ ] **Step 5:** Commit: `git add src && git commit -m "Tela de membros e cadastros pendentes"`.

---

### Task 10: Frontend — Comunidades, Contas, Permissões e Minhas comunidades

**Files:** Create `src/telas/admin/Comunidades.tsx`, `src/telas/MinhasComunidades.tsx` (+ testes); Modify `src/telas/admin/Contas.tsx`, `src/telas/admin/Permissoes.tsx` (+ testes), `src/Rotas.tsx` (trocar provisórios).

- [ ] **Step 1: Testes:** Comunidades (plataforma): lista com membros/pendentes; criar (erros 422/409 da API); renomear; ativar/desativar; "Indicar administrador" por e-mail ou nome de usuário. Contas: criar pede comunidade e papel (sem perfil); marca "Administrador da plataforma"; 409 do último administrador aparece. Permissões: perfis `Administrador` e `Membro` (sem `Dono`/`Contato`), da comunidade atual. Minhas comunidades: lista aprovadas e pendentes ("Aguardando aprovação"); "Participar de outra comunidade" com a busca; 200 Pendente/Aprovada e 409 suspensa mostram mensagem; conta sem comunidades vê só esta tela.
- [ ] **Step 2:** FAIL → **Step 3:** implementar → **Step 4:** `npx vitest run && npm run build && npx oxlint` PASS.
- [ ] **Step 5:** Commit: `git add src && git commit -m "Telas de comunidades, contas, permissões por papel e minhas comunidades"`.

---

### Task 11: Espec e CLAUDE.md

**Files:** Modify `backend/espec.md`, `frontend/docs/espec.md` (cópia idêntica), `backend/CLAUDE.md`, `frontend/CLAUDE.md`, `backend/README.md` (seção de banco: X-Comunidade não muda o setup; mencionar a comunidade inicial).

- [ ] **Step 1:** Na espec: HUs novas (criar comunidade e indicar administrador; aprovar/recusar/suspender participação; participar de outra comunidade; escolher a comunidade), RNs novas (comunidade, participação, papéis, isolamento, mensagens do Global Constraints), decisões D48+ (banco único, isolamento B, conta com várias comunidades, escolha da comunidade no cadastro com aprovação, calendário por comunidade, fim dos perfis Dono/Contato, decisões do Claude listadas no design); revisar RN03, RN63–RN67, RN72, RN77, RN94 (removida), HU18–HU20. Copiar para `frontend/docs/espec.md` (`cmp` sem diferença).
- [ ] **Step 2:** Nos `CLAUDE.md`: contrato da API (seção deste plano), perfis → papéis, isolamento (RLS, `X-Comunidade`, `definir_comunidade`, `na_comunidade` nos testes), regra "toda tabela de dados nova precisa de `comunidade_id` + política".
- [ ] **Step 3:** Commits separados em cada repositório: `git commit -am "Espec e CLAUDE.md: comunidades"`.

---

### Task 12: Verificação final e teste manual

- [ ] **Step 1:** Suítes completas: `cd backend && venv/bin/python -m pytest -q` e `cd frontend && npx vitest run && npm run build && npx oxlint` → tudo passa (registrar contagens).
- [ ] **Step 2:** Revisão do branch inteiro (subagente revisor) contra o design; corrigir o que for confirmado.
- [ ] **Step 3:** Subir a API com `DB_NAME=empresta_ai_comunidades` (variável de ambiente na linha de comando, sem mudar o `.env`; a cópia já existe) e o frontend.
- [ ] **Step 4:** Conferir na cópia: `GET /saude` ok; `admin` entra como plataforma e vê a "Comunidade inicial" com os dados de antes; `victorteste` entra e vê os objetos e empréstimos dele. Criar a comunidade "Residencial Aurora" para o teste do dono.
- [ ] **Step 5:** Abrir o Chrome em `http://localhost:5173` e passar ao dono o roteiro de teste (entrar como admin, criar comunidade, criar conta escolhendo a comunidade, aprovar, trocar de comunidade, conferir o isolamento).
- [ ] **Step 6:** Avisar o dono: os commits são dele; o banco `empresta_ai` será migrado na próxima subida da API com o código novo (backup já feito em `~/backups/`).
