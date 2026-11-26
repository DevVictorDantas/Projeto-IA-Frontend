# Empresta Aí — Frontend

Sistema web para o dono controlar os objetos que empresta (CDs, video games, livros etc.): acervo, contatos, empréstimos, renovações, devoluções e atrasos.

Este repositório (GitHub: Projeto-IA-Frontend) tem só a interface web. A API fica em outro repositório (Projeto-IA-Backend, ao lado, em `../backend/`), em Python/FastAPI; o contrato dela está resumido abaixo e completo em `http://localhost:8000/docs` com a API no ar.

## Referências

- `docs/espec.md` — especificação do MVP (v1.0): HU01–HU20, RN01–RN78, decisões D01–D42. É a fonte da verdade das regras e das mensagens. Cópia da espec do repositório do backend (a versão principal fica lá; se divergirem, vale a de lá).
- `docs/prototipo.html` — protótipo funcional (HTML único, dados no localStorage). Base do **visual** e do comportamento das telas. Abra direto no navegador. Diferenças em relação ao sistema real (nesses pontos vale a espec e a API):
  - não tem os perfis Administrador/Dono (HU18–HU20), a tela de contas nem a de permissões;
  - a criação de conta pelo visitante só pede e-mail e senha e já entra no sistema (no sistema real, RN77: e-mail, nome de usuário, senha e confirmação; perfil sempre Dono; volta para a tela de entrar);
  - as configurações são as 3 marcas de pontos facultativos; no sistema real é uma lista só de datas não úteis (RN57, RN78): pontos facultativos calculados todo ano, que o dono exclui, inclui e edita (datas editadas valem só no ano), e outras datas que ele cadastra;
  - guarda os dados no navegador; aqui tudo vem da API.
- No protótipo, comentários `// RNxx` e `// HUxx` ligam cada trecho à regra; `// LACUNA` marca o que a espec não define; `FORA DA ESPEC` marca pedidos do dono fora da espec.

## Estrutura

- `src/` — aplicação React 19 + TypeScript, com React Router:
  - `api/cliente.ts` — único ponto de acesso à API: `api<T>(caminho, {metodo, corpo})`, token e renovação (`X-Token`), `ErroApi` (`status`, `mensagens`), fim da sessão (`aoExpirar`).
  - `sessao/` — conta logada, `entrar`, `sair` e a volta automática para `/entrar` (RN76): `useSessao()`.
  - `Rotas.tsx` — rotas; só `/entrar` e `/criar-conta` abrem sem login; todo o resto fica dentro de `ComSessao` (RN01), que leva para `/entrar`, e `SoAdministrador` protege Contas e Permissões.
  - `componentes/` — `Casca` (menu lateral; itens Contas e Permissões só para o Administrador; seletor "Trabalhando na conta" do administrador, RN72; faixa de aviso), `Modal` (`ModalFormulario`, `ModalConfirmar`, `ListaErros`), `Icone`/`Marca`.
  - `contexto/` — `useAviso()` (faixa de sucesso/erro) e `useContaTrabalho()` (`comConta(caminho)` acrescenta `?conta=` do administrador; use em TODO pedido de dados).
  - `util/` — `useDados(caminho)` (carrega e recarrega um GET) e `formatarData`.
  - `telas/` — uma pasta ou arquivo por área: `Entrar`, `CriarConta`, `Inicio` (painel), `objetos/`, `contatos/`, `emprestimos/` (inclui `ModalNovoEmprestimo`, aberto também do Início e do detalhe do objeto; depois de registrar, ele mesmo abre a página do empréstimo criado), `Configuracoes` (com `configuracoes/DatasNaoUteis`, RN78), `admin/` (`Contas`, `Permissoes`).
  - `estilos/global.css` — CSS do protótipo + acréscimos; CSS de uma área em `estilos/<area>.css`, importado pela tela. Sem `style=` no JSX.
- Testes em arquivos `*.test.tsx` ao lado do código; setup em `src/test/setup.ts` (matchers do jest-dom e limpeza entre testes). Para telas, `src/test/apiFalsa.tsx`: `apiFalsa({"GET /objetos": {corpo}})` simula a API por rota e devolve os pedidos feitos; `montarLogado(caminho, conta?)` abre o sistema logado (Dono ou `CONTA_ADMIN`).
- `docs/` — espec e protótipo (não entram no build).
- `vercel.json` — deploy na Vercel: build `npm run build` (saída `dist/`) e reescrita de qualquer caminho para `index.html` (rotas do React Router). A API em produção vem de `VITE_API_URL` (variável da Vercel, lida no build); Node 24.x fixado em `package.json` (`engines`). Passo a passo no README.
- `index.html` (raiz) — ponto de entrada do Vite. Não confundir com o protótipo.

## Ambiente e comandos (npm, Node 24)

- `npm install` — dependências.
- `npm run dev` — http://localhost:5173 (a porta liberada no CORS da API). Precisa da API no ar: em `../backend/`, `source venv/bin/activate` e `uvicorn app.main:app --reload`.
- `npm test` (Vitest, uma vez) e `npm run test:watch`.
- `npm run build` (checa os tipos com `tsc` e gera `dist/`) e `npm run lint` (oxlint).
- Endereço da API em `VITE_API_URL` (modelo em `.env.example`; padrão `http://localhost:8000`). Configuração local em `.env.local` (fora do Git).
- Testes: Vitest (padrão do Vite) com Testing Library (`@testing-library/react`, `user-event`) e jsdom.

## Contrato da API

Corpo e respostas em JSON. Datas trafegam como `AAAA-MM-DD`; na tela, sempre `DD/MM/AAAA`. Campos cujo nome tem `texto` (ex.: `status_texto`, `texto_lista`, `texto_prazo`, os itens do painel, `confirmacao_exclusao`, `aviso_exclusao`) já vêm prontos e com as datas formatadas: exiba como vierem, não recalcule.

### Sessão e criação de conta (HU01, RN74–RN77)

- `POST /auth/entrar` `{login, senha}` — `login` é o e-mail **ou** o nome de usuário. Resposta: `{access_token, token_type, expira_em, conta: {id, email, username, perfil}}`; `perfil` é `"Administrador"` ou `"Dono"`.
- Demais pedidos: cabeçalho `Authorization: Bearer <token>`.
- **Renovação:** toda resposta de pedido autenticado (inclusive as de erro) traz `X-Token` e `X-Token-Expira-Em`. Troque o token guardado a cada resposta. A sessão acaba após 60 minutos sem uso: quando `X-Token-Expira-Em` passar, volte sozinho para a tela de entrar com "Sua sessão expirou. Entre novamente".
- `GET /auth/eu` — conta da sessão. `POST /auth/sair` (204) — invalida a sessão no servidor; depois apague o token e vá para a tela de entrar.
- 401 = sem sessão válida → tela de entrar, mostrando o `detail` ("Entre para continuar", "Sua sessão expirou. Entre novamente" ou "Conta desativada. Fale com o administrador do sistema").
- `POST /auth/criar-conta` `{email, username, senha, confirmacao_senha}` (sem token) → 201 `{id, email, username, perfil: "Dono"}`. Não devolve token: a tela volta para `/entrar` com "Conta criada. Entre com o seu e-mail ou nome de usuário". Erros: 422 com todos juntos em `erros` ("E-mail inválido", nome de usuário RN74, senha curta/longa, "As senhas não conferem"); 409 com e-mail e/ou nome de usuário já usados. Não há campo de perfil: mandar `perfil` dá 422 "Dados inválidos" (RN77).

### Erros

- Regra da espec: 422 (validação) ou 409 (bloqueio, ex.: excluir objeto emprestado) com `{"detail": "<primeira mensagem>", "erros": ["<todas>"]}`. Mostre as mensagens exatamente como vierem (são as da espec).
- 403 `{"detail": "Você não tem permissão para esta ação"}`; 404 `{"detail": "... não encontrado"}` (registro de outra conta também é 404).
- Pedido fora do formato: 422 `{"detail": "Dados inválidos", "campos": [...]}`.

### Conta em que se trabalha (RN72)

- O Dono vê e altera só a própria conta. O Administrador pode trabalhar em qualquer conta: nas rotas de dados, acrescente `?conta=<id da conta>` (as contas vêm de `GET /contas`) e mostre o e-mail da conta escolhida nas telas de dados. Sem `?conta=`, as listas do administrador juntam todas as contas.

### Rotas

| Área | Rotas |
| --- | --- |
| Painel (HU13, HU15) | `GET /painel` → `{hoje, vencem_em_breve: {itens, mensagem}, atrasados: {itens, mensagem}}`; cada item tem `texto` pronto ("Dom Casmurro com Ana Souza vence em 2 dias (17/11/2026)") e `emprestimo_id` |
| Objetos (HU02–HU05) | `GET /objetos?categoria=&busca=` → `{itens, mensagem, categorias}` (item: `nome, categoria, estado_conservacao, status, status_texto, atrasado`); `POST /objetos` e `PUT /objetos/{id}` `{nome, categoria, estado_conservacao}`; `GET`/`DELETE /objetos/{id}` |
| Histórico (HU14) | `GET /objetos/{id}/historico` → `{objeto, itens, mensagem}` (item: contato, datas, situação, `tempo_emprestado`, `houve_atraso`, estados de saída e retorno, `renovacoes[].texto`, observação, justificativa, motivo) |
| Contatos (HU06–HU07) | `GET /contatos` → `{itens, mensagem}` (item: `nome, telefone, email, observacao, emprestimos_em_aberto_texto, tem_atraso, aviso_exclusao`); `POST`, `PUT /contatos/{id}` `{nome, telefone, email, observacao}`; `GET`/`DELETE /contatos/{id}` |
| Empréstimos (HU08–HU12, HU17) | `GET /emprestimos?situacao=Vigente&situacao=Atrasado&situacao=Encerrado` → `{filtros, itens, mensagem}`; sem filtro (ou `?situacao=` vazio) traz todos. Item: `objeto, contato, data_emprestimo, data_limite, situacao, situacao_filtro, texto_prazo, texto_lista, acoes {renovar, registrar_devolucao, registrar_nao_devolucao, editar_observacao}, aviso_renovacao, confirmacao_exclusao` |
| Novo empréstimo (HU08) | `GET /emprestimos/opcoes` → `{hoje, objetos (só disponíveis), mensagem_objetos, contatos [{nome, bloqueado, mensagem}]}`; `GET /emprestimos/previa?prazo_dias=&data_emprestimo=` → `{data_limite, texto: "Data limite: 17/11/2026 — faltam 15 dias"}` (chamar enquanto o prazo é digitado, RN23); `POST /emprestimos` `{objeto_id, contato_id, data_emprestimo (vazio = hoje), prazo_dias, observacao}` |
| Ações do empréstimo | `GET /emprestimos/{id}` (com `renovacoes`); `PATCH` `{observacao}`; `POST /{id}/renovacoes` `{dias_adicionais}`; `POST /{id}/devolucao` `{data_devolucao (vazio = hoje), estado_conservacao_retorno, solicitada_pelo_dono, justificativa}`; `POST /{id}/nao-devolucao` `{data_prevista_devolucao (vazio = data limite), motivo}`; `DELETE /emprestimos/{id}` |
| Pontos facultativos (HU16, RN57) | `GET`/`PUT /configuracoes/pontos-facultativos` `{carnaval, cinzas, corpus_christi}` (incluir/excluir da lista) → `{ano, pontos: [{chave, rotulo, nome, justificativa, nao_util, datas, datas_calculadas, datas_editadas}]}` (datas em DD/MM/AAAA; `datas` = editadas para o ano ou calculadas). `PUT /configuracoes/pontos-facultativos/{chave}` `{nome, justificativa?, datas: ["AAAA-MM-DD"]}` edita o ponto: nome/justificativa valem todo ano, datas só no ano atual; erros 422 com `erros` ("Informe o nome do feriado", "Informe a data", "A data deve ser de <ano>", "Informe no máximo N data(s)"), 404 "Ponto facultativo não encontrado". Tudo é por conta (RN03) |
| Outras datas não úteis (RN78) | `GET /configuracoes/datas-nao-uteis` → `{itens: [{id, conta_id, data, nome, justificativa}], mensagem}` (ordem de data; `mensagem` = "Nenhuma data cadastrada" se vazia); `POST` (201) e `PUT /{id}` com `{data: "AAAA-MM-DD", nome, justificativa?}` → o item; `DELETE /{id}` (204). Erros: 422 com `erros` (todos juntos), 409 "Essa data já está cadastrada", 404 "Data não encontrada". Permissões do módulo `pontos_facultativos`; aceita `?conta=` |
| Contas (HU18, só Administrador) | `GET`/`POST /contas` `{email, username, senha, perfil}`; `GET`/`PATCH /contas/{id}` `{perfil?, ativa?, senha?}` |
| Permissões (só Administrador, FORA DA ESPEC) | `GET /permissoes`; `GET`/`PUT /permissoes/{perfil}` com os 4 módulos (`objetos`, `contatos`, `emprestimos`, `pontos_facultativos`), cada um `{cadastrar, consultar, editar, excluir, exclusivo_dono}`. Tela com checkboxes e botão "Salvar perfil", que envia o perfil inteiro de uma vez |

Listas vazias trazem `mensagem` com o texto da espec (ex.: "Nenhum empréstimo encontrado para os filtros selecionados"); mostre-a no lugar da tabela.

## Regras de interface (resumo da espec)

- Interface em português do Brasil; datas `DD/MM/AAAA`.
- Mensagens de erro e validação exatamente como na espec (a API já as devolve assim).
- Data limite e dias faltantes aparecem juntos e na hora em que o prazo é digitado (RN23, `/emprestimos/previa`).
- Confirmação antes de excluir objeto, contato (texto em `aviso_exclusao`) e empréstimo (texto em `confirmacao_exclusao`, RN60).
- Opção indisponível não aparece: use `acoes` do empréstimo (ex.: sem "Renovar" para atrasado, com o `aviso_renovacao`); contato com `bloqueado` mostra a `mensagem` e não deixa salvar (RN20); objeto indisponível não aparece na lista de seleção (RN14).
- Lista de empréstimos: abre sem filtro (tudo) no primeiro acesso e depois mantém as situações marcadas pelo usuário (FORA DA ESPEC, substitui a RN43).
- Telas do Administrador (contas, permissões, escolha de conta) só aparecem para o perfil Administrador.
- Pensado para computador (a partir de 1280 px), funcionando no navegador do celular sem layout dedicado (D26).
- Acessibilidade (seção 10): campos com rótulo, contraste WCAG 2.1 AA, situação indicada por texto e não só por cor.

## Convenções

- Commits e push são feitos exclusivamente pelo dono (branch `main`). Não commitar nem fazer push.
- Este repositório: `origin` = Projeto-IA-Frontend. No computador do dono, os dois repositórios ficam lado a lado na pasta de trabalho `Projeto-IA/`: `backend/` (Projeto-IA-Backend) e `frontend/` (este).
