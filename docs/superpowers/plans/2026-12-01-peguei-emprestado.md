# Quem pegou emprestado usa o sistema, devolução com foto e observação do objeto — plano de implementação

> **Para agentes:** SUB-SKILL OBRIGATÓRIA: superpowers:executing-plans (execução nativa, como nas etapas anteriores). Passos com checkbox (`- [ ]`). Não commitar (os commits são do dono).

**Objetivo:** quem pegou emprestado cria conta (perfil Contato), liga-se ao contato de cada dono por código de convite, vê o que pegou (em aberto e histórico) e informa a devolução com foto, que o dono confirma; o objeto ganha observação.

**Arquitetura:** backend FastAPI + SQL puro. Perfil e módulo de permissão novos entram nos enums por um arquivo de tipos aplicado antes do `schema.sql`. A ligação é a coluna `contato.conta_ligada_id`, preenchida ao usar o código de `convite_contato`. A área "Peguei emprestado" tem rotas próprias (`/peguei-emprestado`), filtradas pela ligação, nunca pelo `filtro_conta` do dono. O aviso de devolução fica em `aviso_devolucao` até o dono confirmar, quando vira a devolução de sempre (RN32–RN37). Frontend React: o menu passa a seguir os módulos que a conta pode consultar.

**Stack:** Python 3.14, FastAPI, psycopg2, Pillow, pytest; React 19, TypeScript, Vitest e Testing Library.

**Espec / design:** `frontend/docs/superpowers/specs/2026-12-01-peguei-emprestado-design.md` (aprovado em 2026-12-01). Ler inteiro antes de começar; mensagens e regras exatas estão lá.

## Restrições globais

- Perfis: `Administrador`, `Dono`, `Contato`. Módulo novo: `peguei_emprestado` (consultar = ver a área; cadastrar = usar código e informar devolução).
- Mensagens novas (exatas): "Informe o código do convite"; "Código de convite inválido ou expirado"; "Você não pode usar o convite de um contato seu"; "Sua conta já está ligada a um contato deste dono"; "Muitas tentativas. Tente novamente mais tarde" (429); "Este contato já usa o sistema. Desfaça a ligação para gerar outro convite" (409); "Anexe uma foto do objeto"; "A observação deve ter até 500 caracteres"; "Você ainda não tem empréstimos ligados à sua conta. Peça ao dono o código do convite."; "Nenhum empréstimo em aberto"; "Nenhum empréstimo encerrado".
- Convite: 8 caracteres do alfabeto `ABCDEFGHJKMNPQRSTUVWXYZ23456789`, exibido `XXXX-XXXX`, comparado sem hífen/espaços e em maiúsculas; vale 7 dias; uso único; gerar de novo troca.
- Limite: 10 códigos errados por hora por conta (ou por IP no criar conta) → 429.
- Quem pegou emprestado nunca recebe `conta_id` do dono, `contato_id`, nome/telefone/e-mail/observação do contato, nem `acoes` do dono. Empréstimo não ligado à conta = 404.
- Prazos e situação na área "Peguei emprestado" usam o calendário da conta do dono (`confs_das_contas` com o `conta_id` do empréstimo).
- Fotos (aviso e devolução) seguem a RN79: `tratar_foto`, `image/webp`, `Cache-Control: private, no-store`.
- `schema.sql` continua idempotente; valores novos de enum ficam em `db/tipos.sql`, aplicado antes e em execução separada (o PostgreSQL não deixa usar valor novo de enum na mesma transação).
- SQL sempre parametrizado (`test_sql_seguro`); responsivo até 360 px; sem `style=` no JSX; lint sem setState síncrono em effect.

## Foco de revisão

1. **Id adivinhado:** um Contato pedindo `GET /peguei-emprestado/{id}` (ou foto, ou devolução) de empréstimo de outra pessoa, ou de um contato cuja ligação foi desfeita → 404.
2. **Convite antigo:** código trocado, já usado, vencido ou de ligação desfeita → "Código de convite inválido ou expirado".
3. **Banco já em uso:** subir a API num banco criado antes desta etapa (enums antigos, sem colunas novas) cria tudo sem erro e sem perder dados; o perfil Contato recebe as permissões padrão certas (tudo desmarcado menos `peguei_emprestado`).
4. **Contato nas rotas do dono:** perfil Contato em `/objetos`, `/contatos`, `/emprestimos`, `/painel`, `/configuracoes/*` → 403.
5. **Atraso na confirmação:** aviso informado no prazo e confirmado pelo dono dias depois → devolução sem atraso (data = a informada).

---

### Tarefa 1: tipos, perfil Contato, permissões, sessão com módulos, observação do objeto (backend)

**Arquivos:** criar `backend/db/tipos.sql`; alterar `backend/db/schema.sql`, `backend/db/criar_banco.py`, `backend/app/seguranca.py` (`MODULOS`, `PERFIL_CONTATO`), `backend/app/rotas/contas.py` e `permissoes.py` (`PERFIS`), `backend/app/rotas/auth.py` (`modulos`, `tipo`, `/auth/quero-emprestar`), `backend/app/nucleo/validacoes.py` e `backend/app/rotas/objetos.py` (observação), `backend/app/servicos.py` (`objeto_com_status`); testes em `backend/tests/test_perfil_contato.py` e `test_acervo.py`.

**Produz:**
- `db/tipos.sql`: `ALTER TYPE perfil_conta ADD VALUE IF NOT EXISTS 'Contato'`, `ALTER TYPE modulo_permissao ADD VALUE IF NOT EXISTS 'peguei_emprestado'` (e mover para cá o `'Ferramentas'`), cada tipo antes criado se faltar (o `CREATE TYPE` continua no `schema.sql` com a lista completa). `criar_tabelas_que_faltam` executa `tipos.sql` antes do `schema.sql`, em `execute` separado.
- Carga de permissões padrão explícita (só se a linha faltar): Contato = tudo desmarcado nos 4 módulos antigos e `peguei_emprestado` cadastrar+consultar; Dono = `peguei_emprestado` cadastrar+consultar (os outros como hoje); Administrador = tudo, exclusivo dono.
- `objeto.observacao text` (`ADD COLUMN IF NOT EXISTS`, check ≤ 500); `validar_objeto(nome, categoria, estado, observacao)` com "A observação deve ter até 500 caracteres"; `observacao` no corpo e na resposta do objeto (vazio → `null`).
- `ContaResumo` e `RespostaEntrar.conta` ganham `modulos: list[str]` (módulos com `consultar`).
- `POST /auth/criar-conta` exige `tipo` (`"dono"` → Dono; `"peguei_emprestado"` → Contato); outro valor ou ausente → 422 "Dados inválidos". (`codigo_convite` entra na tarefa 2.)
- `POST /auth/quero-emprestar` (só perfil Contato, senão 403) → conta com perfil Dono e `modulos` novos.

- [ ] Testes:
  - `test_banco_antigo_ganha_perfil_e_modulo` (cria um banco com o `schema.sql` antigo do `git show HEAD:db/schema.sql`, insere dados, roda `criar_tabelas_que_faltam`, confere enums, colunas, permissões do Contato e dados intactos);
  - `test_criar_conta_sou_dono` / `test_criar_conta_peguei_emprestado` (perfil certo; `modulos` no login);
  - `test_criar_conta_sem_tipo_e_422`;
  - `test_contato_nao_acessa_rotas_do_dono` (objetos, contatos, emprestimos, painel, configuracoes → 403);
  - `test_quero_emprestar_vira_dono` e `test_dono_nao_usa_quero_emprestar` (403);
  - `test_permissoes_listam_tres_perfis_e_cinco_modulos`;
  - `test_observacao_do_objeto` (grava, devolve, vazio = null, 501 caracteres = mensagem, junto com os outros erros).
- [ ] Rodar e ver falhar; implementar; `python -m pytest` inteiro passando (ajustar testes de criar conta existentes para mandar `tipo`).

### Tarefa 2: convite e ligação (backend)

**Arquivos:** `backend/db/schema.sql` (`contato.conta_ligada_id`, `convite_contato`, `tentativa_convite`), `backend/app/rotas/contatos.py`, novo `backend/app/rotas/peguei_emprestado.py` (rota de ligação), `backend/app/rotas/auth.py` (`codigo_convite`), novo `backend/app/nucleo/convites.py` (gerar e normalizar código, puro); testes `backend/tests/test_convites.py`.

**Produz:**
- `gerar_codigo() -> str` (8 caracteres do alfabeto), `normalizar_codigo(texto) -> str` (sem hífen/espaços, maiúsculas), `formatar_codigo(codigo) -> "XXXX-XXXX"`.
- `POST /contatos/{id}/convite` (contatos.editar) → `{codigo: "XXXX-XXXX", expira_em, texto}`; 409 se ligado. `DELETE /contatos/{id}/ligacao` (contatos.editar) → 204 (apaga convite pendente também).
- Contato (lista e detalhe) ganha `usa_o_sistema: bool` e `convite: {codigo, expira_em} | null` (só o vigente).
- `ligar_por_codigo(cur, conta, codigo, agora) -> dict` (dono `{username}`), usada por `POST /peguei-emprestado/ligacoes` (peguei_emprestado.cadastrar) e pelo criar conta; aplica as mensagens e o limite (erro conta como tentativa; tentativas > 1 h são apagadas).
- `POST /auth/criar-conta` aceita `codigo_convite` (só com `tipo = "peguei_emprestado"`; com `"dono"` → 422 "Dados inválidos"); código inválido entra nos erros 422 junto com os outros; conta e ligação gravadas na mesma transação.

- [ ] Testes: gerar e usar; código com minúsculas/sem hífen; vencido (relógio `hoje` + 8 dias); usado; trocado (o antigo falha); ligação desfeita (código antigo falha, contato volta a gerar); próprio contato; segunda ligação com o mesmo dono; mesma conta ligada a dois donos; limite (11ª tentativa errada → 429, e passa depois de 1 h); criar conta com código válido (ligada), inválido (nada salvo, mensagem junto com senha curta), com `tipo=dono` + código (422); contato de outra conta → 404 no convite; `usa_o_sistema` e `convite` na lista; excluir contato desfaz a ligação.
- [ ] Rodar e ver falhar; implementar; suíte inteira passando.

### Tarefa 3: área "Peguei emprestado" (backend)

**Arquivos:** `backend/app/rotas/peguei_emprestado.py`, `backend/app/main.py` (router), `backend/tests/test_peguei_emprestado.py`.

**Produz:**
- `GET /peguei-emprestado` → `{em_aberto: {itens, mensagem}, historico: {itens, mensagem}, ligacoes: int, mensagem_sem_ligacao: str | null}`; em aberto por data limite; histórico do encerramento mais recente para o mais antigo.
- Item: `id, objeto {nome, categoria, foto_atualizada_em, observacao}, dono {username, email}, data_emprestimo, data_limite, situacao, texto_prazo, texto_lista, estado_saida, estado_retorno, data_devolucao, dias_atraso_devolucao, observacao, justificativa_devolucao, motivo_nao_devolucao, renovacoes[].texto, aviso_devolucao, aviso_recusado_em, tem_foto_devolucao, pode_informar_devolucao`. Sem `conta_id`, `contato_id`, `acoes`.
- `GET /peguei-emprestado/{id}` (detalhe, mesmo item) e `GET /peguei-emprestado/{id}/foto` (foto do objeto) → 404 se o empréstimo não for de um contato ligado à conta (para o Administrador: à conta escolhida em `?conta=`, com exclusivo dono).

- [ ] Testes: lista separada e ordenada; calendário do dono (data não útil cadastrada pelo dono muda o texto do prazo); campos proibidos ausentes; isolamento (outra conta Contato, id de outro empréstimo, ligação desfeita → 404 nas três rotas); vazio sem ligação (mensagem) e com ligação sem empréstimos; dois donos juntos; admin com `?conta=`; Dono também usa a área.
- [ ] Rodar e ver falhar; implementar; suíte inteira passando.

### Tarefa 4: devolução informada com foto (backend)

**Arquivos:** `backend/db/schema.sql` (`aviso_devolucao`, `emprestimo_foto_devolucao`), `backend/app/rotas/peguei_emprestado.py`, `backend/app/rotas/emprestimos.py` (`registrar_devolucao`, `_item`, `SQL_EMPRESTIMOS`, rotas novas), `backend/app/rotas/painel.py` (nada a mudar além de conferir), `backend/tests/test_aviso_devolucao.py`.

**Produz:**
- `POST /peguei-emprestado/{id}/devolucao` multipart (`foto` obrigatória, `data_devolucao` opcional = hoje, `comentario` ≤ 500) → item atualizado. Erros: "Anexe uma foto do objeto"; os da foto (RN79); os da data da devolução de hoje (RN32–RN34, mesmas funções); 409 com aviso pendente ou empréstimo encerrado.
- `aviso_devolucao` grava `data_devolucao, comentario, foto, informado_em`; recusar grava `recusado_em` e apaga o pendente (o item mostra `aviso_recusado_em` até um novo aviso ou o encerramento).
- `_item` (dono) ganha `aviso_devolucao: {data_devolucao, comentario, informado_em} | null`, `tem_foto_devolucao` e `acoes.confirmar_devolucao`, `acoes.recusar_aviso`.
- `POST /emprestimos/{id}/devolucao` aceita JSON (como hoje) ou multipart com `foto` opcional; havendo aviso pendente, a foto do aviso vira a foto da devolução (a enviada, se houver, tem prioridade) e o aviso é apagado. Não devolução e exclusão também apagam o aviso.
- `DELETE /emprestimos/{id}/aviso-devolucao` (emprestimos.editar) → 204. `GET /emprestimos/{id}/foto-devolucao` e `/foto-aviso`; `GET /peguei-emprestado/{id}/foto-devolucao` e `/foto-aviso`.

- [ ] Testes: informar sem foto (mensagem), com arquivo inválido, data futura, duplicado (409); dono vê o aviso e confirma com a data informada (atraso calculado até ela — **informado no prazo, confirmado 5 dias depois → 0 dias de atraso**); recusar (mensagem para quem pegou; pode informar de novo); não devolução descarta o aviso; foto opcional no registro do dono sem ligação; fotos com isolamento (outra conta → 404); Contato sem `peguei_emprestado.cadastrar` → 403.
- [ ] Rodar e ver falhar; implementar; suíte inteira passando.

### Tarefa 5: espec e contratos

**Arquivos:** `backend/espec.md` (+ cópia `frontend/docs/espec.md`), `backend/CLAUDE.md`, `frontend/CLAUDE.md`, `backend/README.md` (se citar perfis).

- [ ] Espec: RN63, RN64, RN77 revistas; RN novas (a partir de RN81) para convite, ligação e mensagens, área "Peguei emprestado", aviso de devolução e confirmação, foto opcional da devolução, passar a emprestar, limite de tentativas, observação do objeto (RN06–RN08 vizinhas); HUs novas (HU21–HU26) e cenários em HU01, HU02/HU04, HU06/HU07, HU10; seção 4 (ator Contato), seção 7 (aviso não muda a situação), seção 8 (tabelas e colunas novas), seção 9 (casos de borda do foco de revisão); D44–D46; cabeçalho com as contagens.
- [ ] `CLAUDE.md` do backend (rotas, tabelas, `tipos.sql`, permissões FORA DA ESPEC com o perfil e o módulo novos) e contrato do frontend (todas as rotas e campos das tarefas 1–4).

### Tarefa 6: sessão, menu, criar conta, permissões e observação (frontend)

**Arquivos:** `frontend/src/sessao/contexto.ts` (tipo `Conta` com `modulos`, `Perfil` com `'Contato'`), `frontend/src/componentes/Casca.tsx` (itens por módulo; "Peguei emprestado" com ícone novo), `frontend/src/Rotas.tsx` (rota `peguei-emprestado`, `peguei-emprestado/:id`; `/` do Contato redireciona para `/peguei-emprestado`), `frontend/src/telas/CriarConta.tsx` (escolha "Sou dono"/"Peguei emprestado" e campo "Código do convite (opcional)"), `frontend/src/telas/admin/Permissoes.tsx` (perfil Contato e módulo "Peguei emprestado"), `frontend/src/telas/admin/Contas.tsx` (perfil Contato na escolha), `frontend/src/telas/objetos/ModalObjeto.tsx` e `Objeto.tsx` (observação); testes ao lado.

- [ ] Testes: menu do Contato só com "Peguei emprestado" e do Dono com o de hoje + "Peguei emprestado"; Contato abrindo `/` vai para `/peguei-emprestado`; criar conta envia `tipo` e `codigo_convite` (só no "Peguei emprestado") e mostra os erros juntos; permissões com 3 perfis × 5 módulos; observação enviada, exibida e com erro 422 mostrado.
- [ ] Implementar; `npm test`, `npm run lint`, `npm run build`.

### Tarefa 7: convite no contato (frontend)

**Arquivos:** `frontend/src/telas/contatos/Contatos.tsx` (+ `ModalConvite.tsx`), `frontend/src/estilos/contatos.css`, testes.

- [ ] Testes: "Gerar convite" chama `POST /contatos/{id}/convite` e mostra o código, a validade e o texto com botão "Copiar texto" (`navigator.clipboard.writeText`); contato com `usa_o_sistema` mostra a tag "Usa o sistema" e "Desfazer ligação" (confirmação → `DELETE .../ligacao`), sem "Gerar convite"; convite vigente aparece ao reabrir.
- [ ] Implementar (mobile: ações empilhadas como hoje).

### Tarefa 8: área "Peguei emprestado" (frontend)

**Arquivos:** novos `frontend/src/telas/pegueiEmprestado/PegueiEmprestado.tsx`, `DetalhePegueiEmprestado.tsx`, `ModalCodigo.tsx`, `ModalInformarDevolucao.tsx`, `tipos.ts`, `estilos/peguei-emprestado.css`; `FotoObjeto` aceita o caminho da foto por prop (`caminho?: string`) para usar `/peguei-emprestado/{id}/foto`; testes.

- [ ] Testes: seções "Em aberto" (cartões como os do Início, "de <username>") e "Histórico"; mensagens vazias; "Tenho um código" → `POST /peguei-emprestado/ligacoes` e aviso "Agora você vê o que pegou emprestado de <username>."; detalhe com observação, dono, fotos; "Informar devolução" com foto obrigatória (erro na tela sem foto), data e comentário → multipart; aviso pendente mostra "Devolução informada em DD/MM/AAAA — aguardando o dono" e esconde o botão; aviso recusado mostra a mensagem; "Quero emprestar meus objetos" (só Contato) com confirmação → `POST /auth/quero-emprestar`, atualiza a conta da sessão e o menu.
- [ ] Implementar; 360 px sem rolagem horizontal.

### Tarefa 9: aviso de devolução do lado do dono (frontend)

**Arquivos:** `frontend/src/telas/emprestimos/Emprestimo.tsx`, `ModaisAcoes.tsx` (devolução pré-preenchida e foto opcional), `Emprestimos.tsx` e `Inicio.tsx` (tag "Devolução informada"), `TagSituacao.tsx`, `tipos.ts`/`exemplos.ts`, `objetos/Objeto.tsx` (foto da devolução no histórico); testes.

- [ ] Testes: faixa "Devolução informada por <username> em DD/MM/AAAA" com foto e comentário; "Confirmar devolução" abre a janela preenchida (data informada, estado de saída) e envia; "Recusar aviso" com confirmação → `DELETE .../aviso-devolucao`; tag nos cartões do Início e na lista; foto opcional na devolução (multipart); foto da devolução no detalhe e no histórico do objeto, ao lado da foto do objeto.
- [ ] Implementar.

### Tarefa 10: verificação e teste manual

- [ ] Backend `python -m pytest`; frontend `npm test`, `npm run lint`, `npm run build`.
- [ ] Capturas em 1280 e 360 px (criar conta, Peguei emprestado, detalhe com informar devolução, contato com convite, empréstimo com aviso) sem rolagem horizontal.
- [ ] Ambiente manual em `empresta_ai_manual` (subir a API sobre o banco atual, para provar a atualização de um banco em uso), com uma conta Contato ligada a dois donos, um aviso pendente e um recusado; abrir `/entrar`.
