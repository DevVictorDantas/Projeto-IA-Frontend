# Empresta Aí — Frontend

Sistema web para o dono controlar os objetos que empresta (CDs, video games, livros etc.): acervo, contatos, empréstimos, renovações, devoluções e atrasos. Quem pegou emprestado também usa o sistema (perfil Contato): liga a conta ao contato do dono por código de convite, vê o que pegou e informa a devolução com foto.

Este repositório (GitHub: Projeto-IA-Frontend) tem só a interface web. A API fica em outro repositório (Projeto-IA-Backend, ao lado, em `../backend/`), em Python/FastAPI; o contrato dela está resumido abaixo e completo em `http://localhost:8000/docs` com a API no ar.

## Referências

- `docs/espec.md` — especificação do MVP (v1.0): HU01–HU26, RN01–RN95, decisões D01–D47. É a fonte da verdade das regras e das mensagens. Cópia da espec do repositório do backend (a versão principal fica lá; se divergirem, vale a de lá).
- `docs/prototipo.html` — protótipo funcional (HTML único, dados no localStorage). Base do **visual** e do comportamento das telas. Abra direto no navegador. Diferenças em relação ao sistema real (nesses pontos vale a espec e a API):
  - não tem os perfis Administrador/Dono/Contato (HU18–HU20), a tela de contas nem a de permissões; o menu é fixo (no sistema real, segue os `modulos` da conta);
  - a criação de conta pelo visitante só pede e-mail e senha e já entra no sistema (no sistema real, RN77: escolha "Sou dono"/"Peguei emprestado", e-mail, nome de usuário, senha e confirmação, código do convite opcional em "Peguei emprestado"; volta para a tela de entrar);
  - as configurações são as 3 marcas de pontos facultativos; no sistema real é uma lista só de datas não úteis (RN57, RN78): pontos facultativos calculados todo ano, que o dono exclui, inclui e edita (datas editadas valem só no ano), e outras datas que ele cadastra, de um dia ou em período ("DD/MM/AAAA a DD/MM/AAAA");
  - não tem nada de quem pegou emprestado (HU21–HU26, RN81–RN94): convite no contato ("Gerar convite", "Usa o sistema", "Desfazer ligação"), área "Peguei emprestado", devolução informada com foto, confirmação/recusa pelo dono, foto da devolução e "Quero emprestar meus objetos";
  - não tem a observação do objeto (RN95);
  - não tem a foto do objeto nem os cartões de empréstimos em aberto no Início (RN79, RN80);
  - guarda os dados no navegador; aqui tudo vem da API.
- No protótipo, comentários `// RNxx` e `// HUxx` ligam cada trecho à regra; `// LACUNA` marca o que a espec não define; `FORA DA ESPEC` marca pedidos do dono fora da espec.

## Estrutura

- `src/` — aplicação React 19 + TypeScript, com React Router:
  - `api/cliente.ts` — único ponto de acesso à API: `api<T>(caminho, {metodo, corpo})` (corpo JSON ou `FormData`), `buscarImagem(caminho)` (Blob com o token; 404 → `null`), token e renovação (`X-Token`), `ErroApi` (`status`, `mensagens`), fim da sessão (`aoExpirar`).
  - `sessao/` — conta logada, `entrar`, `sair` e a volta automática para `/entrar` (RN76): `useSessao()`.
  - `Rotas.tsx` — rotas; só `/entrar` e `/criar-conta` abrem sem login; todo o resto fica dentro de `ComSessao` (RN01), que leva para `/entrar`, e `SoAdministrador` protege Contas e Permissões. `/` de quem não consulta empréstimos (perfil Contato) vai para `/peguei-emprestado`; `peguei-emprestado/:id` é o detalhe.
  - `componentes/` — `Casca` (menu lateral; cada item aparece se a conta pode consultar o módulo dele (`conta.modulos`): Início e Empréstimos = `emprestimos`, Objetos, Contatos, Configurações = `pontos_facultativos`, "Peguei emprestado" = `peguei_emprestado`; itens Contas e Permissões só para o Administrador; seletor "Trabalhando na conta" do administrador, RN72; faixa de aviso), `Modal` (`ModalFormulario`, `ModalConfirmar`, `ListaErros`), `Icone`/`Marca`, `FotoObjeto` (foto do objeto buscada com o token e mostrada por object URL, com cache em `util/fotos.ts` por id + `foto_atualizada_em`; sem foto, quadro com o ícone da categoria; `caminho` opcional para outra rota de foto, ex.: `/peguei-emprestado/{id}/foto`).
  - `contexto/` — `useAviso()` (faixa de sucesso/erro) e `useContaTrabalho()` (`comConta(caminho)` acrescenta `?conta=` do administrador; use em TODO pedido de dados).
  - `util/` — `useDados(caminho)` (carrega e recarrega um GET) e `formatarData`.
  - `telas/` — uma pasta ou arquivo por área: `Entrar`, `CriarConta`, `Inicio` (painel e cartões dos empréstimos em aberto, RN80), `objetos/` (observação do objeto, RN95; foto da devolução no histórico; cada empréstimo do histórico começa compactado — contato, período e situação — e amplia ao clicar no contato), `contatos/` (`ModalConvite`: código, validade e "Copiar código" (copia só o código); "Usa o sistema" e "Desfazer ligação"), `emprestimos/` (faixa da devolução informada com "Confirmar devolução"/"Recusar aviso", tag "Devolução informada", foto opcional na devolução) (inclui `ModalNovoEmprestimo`, aberto também do Início e do detalhe do objeto; depois de registrar, ele mesmo abre a página do empréstimo criado), `Configuracoes` (com `configuracoes/DatasNaoUteis`, RN78, inclusive períodos), `pegueiEmprestado/` (`PegueiEmprestado`: seções "Em aberto" e "Histórico", "Tenho um código" (`ModalCodigo`), "Quero emprestar meus objetos"; `DetalhePegueiEmprestado` e `ModalInformarDevolucao`, HU21–HU26), `admin/` (`Contas`, `Permissoes`, com os 3 perfis e os 5 módulos).
  - `estilos/global.css` — CSS do protótipo + acréscimos; CSS de uma área em `estilos/<area>.css`, importado pela tela. Sem `style=` no JSX.
- Testes em arquivos `*.test.tsx` ao lado do código; setup em `src/test/setup.ts` (matchers do jest-dom e limpeza entre testes). Para telas, `src/test/apiFalsa.tsx`: `apiFalsa({"GET /objetos": {corpo}})` simula a API por rota e devolve os pedidos feitos; `montarLogado(caminho, conta?)` abre o sistema logado (`CONTA_DONO`, padrão, `CONTA_ADMIN` ou `CONTA_CONTATO`, com `modulos` de cada perfil).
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

- `POST /auth/entrar` `{login, senha}` — `login` é o e-mail **ou** o nome de usuário. Resposta: `{access_token, token_type, expira_em, conta: {id, email, username, perfil, modulos}}`; `perfil` é `"Administrador"`, `"Dono"` ou `"Contato"`; `modulos` são os módulos que a conta pode consultar (`objetos`, `contatos`, `emprestimos`, `pontos_facultativos`, `peguei_emprestado`) e definem o menu.
- Demais pedidos: cabeçalho `Authorization: Bearer <token>`.
- **Renovação:** toda resposta de pedido autenticado (inclusive as de erro) traz `X-Token` e `X-Token-Expira-Em`. Troque o token guardado a cada resposta. A sessão acaba após 60 minutos sem uso: quando `X-Token-Expira-Em` passar, volte sozinho para a tela de entrar com "Sua sessão expirou. Entre novamente".
- `GET /auth/eu` — conta da sessão (mesmo formato, com `modulos`). `POST /auth/quero-emprestar` (só perfil Contato; outro perfil = 403) → a conta com perfil `"Dono"` e os `modulos` novos: atualize a sessão e o menu (RN94). `POST /auth/sair` (204) — invalida a sessão no servidor; depois apague o token e vá para a tela de entrar.
- 401 = sem sessão válida → tela de entrar, mostrando o `detail` ("Entre para continuar", "Sua sessão expirou. Entre novamente" ou "Conta desativada. Fale com o administrador do sistema").
- `POST /auth/criar-conta` `{tipo, email, username, senha, confirmacao_senha, codigo_convite?}` (sem token). `tipo` é obrigatório: `"dono"` ("Sou dono" → perfil Dono) ou `"peguei_emprestado"` ("Peguei emprestado" → perfil Contato). `codigo_convite` só com `"peguei_emprestado"` (com `"dono"` → 422 "Dados inválidos"); vazio = sem código; aceita minúsculas, espaços e sem hífen; válido = conta criada já ligada ao contato. → 201 `{id, email, username, perfil, modulos}`. Não devolve token: a tela volta para `/entrar` com "Conta criada. Entre com o seu e-mail ou nome de usuário". Erros: 422 com todos juntos em `erros` ("E-mail inválido", nome de usuário RN74, senha curta/longa, "As senhas não conferem", "Código de convite inválido ou expirado"); só sem eles, 409 com e-mail e/ou nome de usuário já usados; 429 "Muitas tentativas. Tente novamente mais tarde" (10 códigos errados na hora, por IP). Não há campo de perfil: mandar `perfil` (ou `tipo` fora dos dois valores) dá 422 "Dados inválidos" (RN77).

### Erros

- Regra da espec: 422 (validação) ou 409 (bloqueio, ex.: excluir objeto emprestado) com `{"detail": "<primeira mensagem>", "erros": ["<todas>"]}`. Mostre as mensagens exatamente como vierem (são as da espec).
- 429 `{"detail": "Muitas tentativas. Tente novamente mais tarde"}` — limite de códigos de convite errados (RN85).
- 403 `{"detail": "Você não tem permissão para esta ação"}` (inclusive perfil Contato nas rotas de objetos, contatos, empréstimos, painel e configurações); 404 `{"detail": "... não encontrado"}` (registro de outra conta também é 404).
- Pedido fora do formato: 422 `{"detail": "Dados inválidos", "campos": [...]}`.

### Conta em que se trabalha (RN72)

- O Dono vê e altera só a própria conta. O Administrador pode trabalhar em qualquer conta: nas rotas de dados, acrescente `?conta=<id da conta>` (as contas vêm de `GET /contas`) e mostre o e-mail da conta escolhida nas telas de dados. Sem `?conta=`, as listas do administrador juntam todas as contas. Exceção: `/peguei-emprestado` é sempre de uma conta só (a do `?conta=` ou a própria), nunca junta contas.

### Rotas

| Área | Rotas |
| --- | --- |
| Painel (HU13, HU15) | `GET /painel` → `{hoje, vencem_em_breve: {itens, mensagem}, atrasados: {itens, mensagem}}`; cada item tem `texto` pronto ("Dom Casmurro com Ana Souza vence em 2 dias (17/11/2026)") e `emprestimo_id` |
| Objetos (HU02–HU05) | `GET /objetos?categoria=&busca=` → `{itens, mensagem, categorias}` (item: `nome, categoria, estado_conservacao, observacao, status, status_texto, atrasado, foto_atualizada_em`); `POST /objetos` e `PUT /objetos/{id}` `{nome, categoria, estado_conservacao, observacao?}` (`observacao` até 500, vazia = `null`; erro "A observação deve ter até 500 caracteres", junto com os outros); `GET`/`DELETE /objetos/{id}` |
| Foto do objeto (RN79) | `PUT /objetos/{id}/foto` multipart, campo `foto` (JPEG, PNG ou WebP, até 5 MB; permissão editar) → o objeto; `DELETE /objetos/{id}/foto` (204); `GET /objetos/{id}/foto` → `image/webp` (com token; 404 "Foto não encontrada" sem foto). Erros 422: "A foto deve ser uma imagem JPEG, PNG ou WebP", "A foto deve ter até 5 MB". `foto_atualizada_em` (ISO ou `null`) vem no objeto e no `objeto` do empréstimo e serve de versão da imagem |
| Histórico (HU14) | `GET /objetos/{id}/historico` → `{objeto, itens, mensagem}` (item: contato, datas, situação, `tempo_emprestado`, `houve_atraso`, estados de saída e retorno, `renovacoes[].texto`, observação, justificativa, motivo, `tem_foto_devolucao` → foto em `GET /emprestimos/{emprestimo_id}/foto-devolucao`) |
| Contatos (HU06–HU07) | `GET /contatos` → `{itens, mensagem}` (item: `nome, telefone, email, observacao, emprestimos_em_aberto_texto, tem_atraso, aviso_exclusao, usa_o_sistema, convite`); `usa_o_sistema` (bool) = ligado a uma conta; `convite` = `{codigo: "XXXX-XXXX", expira_em}` do convite vigente ou `null`. `conta_ligada` = nome de usuário da conta ligada, só para o Administrador (o dono recebe `null`; a tela mostra "Usa o sistema como <usuário>"). `POST`, `PUT /contatos/{id}` `{nome, telefone, email, observacao}`; `GET`/`DELETE /contatos/{id}` (excluir desfaz a ligação) |
| Convite do contato (HU22, RN81–RN83) | `POST /contatos/{id}/convite` (contatos.editar) → `{codigo: "XXXX-XXXX", expira_em, texto}` (`texto` é um texto pronto, hoje não exibido: a janela mostra o código e a validade, e "Copiar código" copia só o código); gerar de novo troca o código; contato ligado → 409 "Este contato já usa o sistema. Desfaça a ligação para gerar outro convite". `DELETE /contatos/{id}/ligacao` (contatos.editar) → 204 (apaga também o convite pendente) |
| Empréstimos (HU08–HU12, HU17) | `GET /emprestimos?situacao=Vigente&situacao=Atrasado&situacao=Encerrado` → `{filtros, itens, mensagem}`; sem filtro (ou `?situacao=` vazio) traz todos. Item: `objeto {id, nome, categoria, foto_atualizada_em}, contato, data_emprestimo, data_limite, situacao, situacao_filtro, texto_prazo, texto_lista, acoes {renovar, registrar_devolucao, registrar_nao_devolucao, editar_observacao, confirmar_devolucao, recusar_aviso}, aviso_renovacao, confirmacao_exclusao, aviso_devolucao, tem_foto_devolucao`. `aviso_devolucao` = `{data_devolucao, comentario, informado_em, username}` da devolução informada pendente, ou `null`; ela não muda a `situacao` |
| Novo empréstimo (HU08) | `GET /emprestimos/opcoes` → `{hoje, objetos (só disponíveis), mensagem_objetos, contatos [{nome, bloqueado, mensagem}]}`; `GET /emprestimos/previa?prazo_dias=&data_emprestimo=` → `{data_limite, texto: "Data limite: 17/11/2026 — faltam 15 dias"}` (chamar enquanto o prazo é digitado, RN23); `POST /emprestimos` `{objeto_id, contato_id, data_emprestimo (vazio = hoje), prazo_dias, observacao}` |
| Ações do empréstimo | `GET /emprestimos/{id}` (com `renovacoes`); `PATCH` `{observacao}`; `POST /{id}/renovacoes` `{dias_adicionais}`; `POST /{id}/devolucao` `{data_devolucao (vazio = hoje; com aviso pendente, vazio = a data informada), estado_conservacao_retorno, solicitada_pelo_dono, justificativa}` em JSON ou multipart com os mesmos campos e `foto` opcional (RN93; com aviso pendente, sem foto enviada vale a do aviso); `DELETE /{id}/aviso-devolucao` (204, recusa o aviso, RN92); `GET /{id}/foto-devolucao` e `GET /{id}/foto-aviso` → `image/webp` (404 "Foto não encontrada"); `POST /{id}/nao-devolucao` `{data_prevista_devolucao (vazio = data limite), motivo}`; `DELETE /emprestimos/{id}` |
| Pontos facultativos (HU16, RN57) | `GET`/`PUT /configuracoes/pontos-facultativos` `{carnaval, cinzas, corpus_christi}` (incluir/excluir da lista) → `{ano, pontos: [{chave, rotulo, nome, justificativa, nao_util, datas, datas_calculadas, datas_editadas}]}` (datas em DD/MM/AAAA; `datas` = editadas para o ano ou calculadas). `PUT /configuracoes/pontos-facultativos/{chave}` `{nome, justificativa?, datas: ["AAAA-MM-DD"]}` edita o ponto: nome/justificativa valem todo ano, datas só no ano atual; erros 422 com `erros` ("Informe o nome do feriado", "Informe a data", "A data deve ser de <ano>", "Informe no máximo N data(s)"), 404 "Ponto facultativo não encontrado". Tudo é por conta (RN03) |
| Outras datas não úteis (RN78) | `GET /configuracoes/datas-nao-uteis` → `{itens: [{id, conta_id, data, data_fim, nome, justificativa}], mensagem}` (ordem de data; `mensagem` = "Nenhuma data cadastrada" se vazia); `POST` (201) e `PUT /{id}` com `{data: "AAAA-MM-DD", data_fim?, nome, justificativa?}` → o item. `data_fim` = data final do período (vazia ou igual à data = um dia só, volta `null`); período até 60 dias, exibido "DD/MM/AAAA a DD/MM/AAAA". `DELETE /{id}` (204). Erros: 422 com `erros` (todos juntos: "Informe a data", "Data final inválida", "A data final não pode ser anterior à data inicial", "O período deve ter no máximo 60 dias", nome e justificativa), 409 "Essa data já está cadastrada" (data de um dia sobreposta) ou "O período inclui uma data já cadastrada", 404 "Data não encontrada". Permissões do módulo `pontos_facultativos`; aceita `?conta=` |
| Peguei emprestado (HU21–HU24, RN84–RN89) | `POST /peguei-emprestado/ligacoes` `{codigo}` (peguei_emprestado.cadastrar) → `{dono: {username}}`; erros 422 "Informe o código do convite", "Código de convite inválido ou expirado", "Você não pode usar o convite de um contato seu"; 409 "Sua conta já está ligada a um contato deste dono"; 429. `GET /peguei-emprestado` (consultar) → `{em_aberto: {itens, mensagem}, historico: {itens, mensagem}, ligacoes, mensagem_sem_ligacao}` (mensagens: "Nenhum empréstimo em aberto", "Nenhum empréstimo encerrado", "Você ainda não tem empréstimos ligados à sua conta. Peça ao dono o código do convite."). Item: `id, objeto {nome, categoria, foto_atualizada_em, observacao}, dono {username, email}, data_emprestimo, data_limite, situacao, texto_prazo, texto_lista, estado_saida, estado_retorno, data_devolucao, dias_atraso_devolucao, observacao, justificativa_devolucao, motivo_nao_devolucao, renovacoes[].texto, aviso_devolucao {data_devolucao, comentario, informado_em} \| null, aviso_recusado_em, aviso_recusado_informado_em, tem_foto_devolucao, pode_informar_devolucao` (sem `conta_id`, `contato_id` nem `acoes`; prazos no calendário do dono). `GET /peguei-emprestado/{id}` (detalhe), `/{id}/foto` (foto do objeto), `/{id}/foto-devolucao`, `/{id}/foto-aviso` → `image/webp`; empréstimo não ligado à conta = 404 |
| Informar devolução (HU24, RN89) | `POST /peguei-emprestado/{id}/devolucao` multipart: `foto` (obrigatória), `data_devolucao` (vazia = hoje), `comentario` (até 500) → o item atualizado. Erros 422 juntos: "Anexe uma foto do objeto", "A data de devolução não pode ser futura", "A devolução não pode ser anterior ao empréstimo", "O comentário deve ter até 500 caracteres" (e depois os da foto, RN79); 409 "A devolução deste empréstimo já foi informada" ou "Este empréstimo já foi encerrado" |
| Contas (HU18, só Administrador) | `GET`/`POST /contas` `{email, username, senha, perfil}` (`perfil`: `Administrador`, `Dono` ou `Contato`); `GET`/`PATCH /contas/{id}` `{perfil?, ativa?, senha?}` |
| Permissões (só Administrador, FORA DA ESPEC) | `GET /permissoes`; `GET`/`PUT /permissoes/{perfil}` (`Administrador`, `Dono`, `Contato`) com os 5 módulos (`objetos`, `contatos`, `emprestimos`, `pontos_facultativos`, `peguei_emprestado`), cada um `{cadastrar, consultar, editar, excluir, exclusivo_dono}`. Tela com checkboxes e botão "Salvar perfil", que envia o perfil inteiro de uma vez |

Listas vazias trazem `mensagem` com o texto da espec (ex.: "Nenhum empréstimo encontrado para os filtros selecionados"); mostre-a no lugar da tabela.

## Regras de interface (resumo da espec)

- Interface em português do Brasil; datas `DD/MM/AAAA`.
- Mensagens de erro e validação exatamente como na espec (a API já as devolve assim).
- Data limite e dias faltantes aparecem juntos e na hora em que o prazo é digitado (RN23, `/emprestimos/previa`).
- Confirmação antes de excluir objeto, contato (texto em `aviso_exclusao`) e empréstimo (texto em `confirmacao_exclusao`, RN60).
- Opção indisponível não aparece: use `acoes` do empréstimo (ex.: sem "Renovar" para atrasado, com o `aviso_renovacao`); contato com `bloqueado` mostra a `mensagem` e não deixa salvar (RN20); objeto indisponível não aparece na lista de seleção (RN14).
- Lista de empréstimos: abre sem filtro (tudo) no primeiro acesso e depois mantém as situações marcadas pelo usuário (FORA DA ESPEC, substitui a RN43).
- Telas do Administrador (contas, permissões, escolha de conta) só aparecem para o perfil Administrador.
- Menu pelos `modulos` da conta: perfil Contato vê só "Peguei emprestado" e cai nela ao entrar; Dono vê o menu completo mais "Peguei emprestado". "Quero emprestar meus objetos" só para o perfil Contato.
- Na área "Peguei emprestado", só "Informar devolução" (quando `pode_informar_devolucao`); com aviso pendente, "Devolução informada em DD/MM/AAAA — aguardando o dono"; com `aviso_recusado_em`, "O dono não confirmou a devolução informada em DD/MM/AAAA" (a data é `aviso_recusado_informado_em`, quando o aviso tinha sido informado).
- Pensado para computador (a partir de 1280 px) e responsivo até 360 px: até 760 px o menu vira gaveta e as tabelas viram cartões (`data-rotulo`). Os cartões do Início ficam em grade no computador e em 1 coluna no celular.
- Acessibilidade (seção 10): campos com rótulo, contraste WCAG 2.1 AA, situação indicada por texto e não só por cor.

## Convenções

- Commits e push são feitos exclusivamente pelo dono (branch `main`). Não commitar nem fazer push.
- Este repositório: `origin` = Projeto-IA-Frontend. No computador do dono, os dois repositórios ficam lado a lado na pasta de trabalho `Projeto-IA/`: `backend/` (Projeto-IA-Backend) e `frontend/` (este).
