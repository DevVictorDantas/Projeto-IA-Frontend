# Quem pegou emprestado também usa o sistema — design

Data: 2026-12-01. Muda a criação de conta (RN77), os perfis (RN63–RN64) e as permissões; cria a área "Peguei emprestado", a devolução informada com foto e a observação do objeto.

## Intenção

Hoje só o dono usa o sistema; o amigo que pega emprestado é um registro (contato) dentro da conta do dono. O dono quer que **todos os envolvidos usem o sistema**: quem pegou emprestado entra e vê o que está com ele e de quem é, com prazos e histórico, sem acesso ao resto dos dados do dono.

## Decisões do dono

- Na criação de conta aparecem duas escolhas: **"Sou dono"** (conta com perfil Dono, como hoje) e **"Peguei emprestado"** (perfil novo).
- O nome do perfil novo ficou a cargo do Claude: **"Contato"** (a mesma palavra que o dono já usa para essas pessoas).
- **Ligação por código de convite** (opção B): no contato, o dono gera um código e manda ao amigo; o amigo informa o código e a conta dele passa a ver os empréstimos daquele contato. Escolhida por segurança: o sistema não confirma e-mail, então ligar pelo e-mail deixaria qualquer um ver os empréstimos de outra pessoa.
- **Uma conta por pessoa**: quem empresta e também pega emprestado usa o mesmo login. Um Dono também pode informar códigos e ver o que pegou. Quem começou como Contato pode passar a Dono ("Quero emprestar meus objetos").
- Quem pegou emprestado vê **os empréstimos em aberto e o histórico** (devolvidos e não devolvidos) dos empréstimos ligados a ele, **com a observação**, justificativa e motivo, e o dono de cada um. Não vê mais nada do dono.
- **Devolução com foto:** quem pegou emprestado **informa a devolução anexando uma foto obrigatória** do objeto (para garantir o estado na devolução). O **dono confirma**, e ao clicar em confirmar a devolução fica registrada.
- **Observação do objeto:** campo novo no cadastro do objeto, para detalhes técnicos.

## Objetivos, não objetivos e anti-objetivos

- Objetivos: informar devolução com foto e confirmação pelo dono; observação no objeto; criar conta como dono ou como quem pegou emprestado; ligar a conta ao contato de um ou mais donos por convite; área "Peguei emprestado" só de leitura; perfil Contato com permissões na tela de permissões; responsivo até 360 px.
- Não objetivos (agora): quem pegou emprestado pedir renovação, conversar com o dono ou receber notificação; confirmação de e-mail; o dono ver dados da conta do amigo além de "usa o sistema".
- Anti-objetivos (seria fracasso mesmo funcionando): alguém ver empréstimo de outra pessoa (por e-mail, id adivinhado, código chutado ou convite antigo); quem pegou emprestado ver objetos, contatos, telefone ou outros empréstimos do dono; o dono perder dados ao trocar de perfil.

## Abordagens consideradas

| | Ligação | Por que sim / não |
|---|---|---|
| A | Pelo e-mail do contato = e-mail da conta | Automático, mas inseguro sem confirmar e-mail. Descartada |
| **B (escolhida)** | Código de convite gerado pelo dono no contato | Só vê quem recebeu o código do dono; vale para vários donos |
| C | O dono informa o nome de usuário do amigo | Erro de digitação mostra o empréstimo a um estranho. Descartada |

| | Contas | |
|---|---|---|
| **1 (escolhida)** | Uma conta por pessoa; perfil Contato pode virar Dono | Um login só |
| 2 | Perfis separados, duas contas para quem empresta e pega | Dois logins e dois e-mails |

## Como funciona

### Perfis e permissões

- Perfis: **Administrador**, **Dono** e **Contato** (novo, valor novo no enum `perfil_conta`).
- Módulo de permissão novo: **`peguei_emprestado`**. Operações usadas: `consultar` (ver a área) e `cadastrar` (informar um código de convite). Editar e excluir não têm uso nesse módulo (a tela de permissões mostra as marcas, como nos outros).
- Padrões (gravados só se a linha ainda não existir, como hoje):
  - Contato: `objetos`, `contatos`, `emprestimos`, `pontos_facultativos` tudo desmarcado; `peguei_emprestado` cadastrar e consultar marcados; exclusivo dono desmarcado.
  - Dono: como hoje nos 4 módulos; `peguei_emprestado` cadastrar e consultar marcados.
  - Administrador: tudo marcado, com exclusivo dono. Na área "Peguei emprestado", vê sempre a da conta escolhida no seletor "Trabalhando na conta" (a própria, por padrão); essa área **nunca junta contas**. Contas de perfil Contato aparecem no seletor (nas telas de objetos, contatos e empréstimos elas ficam vazias, o que é correto).
- O menu do frontend passa a depender das permissões de `consultar` de cada módulo (hoje é fixo por perfil). Login e `GET /auth/eu` devolvem, junto com a conta, os módulos que ela pode consultar. Contato vê no menu só "Peguei emprestado"; Dono vê o menu de hoje mais "Peguei emprestado".
- Tela inicial depois de entrar: Contato vai para "Peguei emprestado"; Dono e Administrador para o Início, como hoje.

### Criar conta (muda a RN77)

- A tela de criar conta mostra primeiro duas escolhas: "Sou dono" ("Quero controlar o que eu empresto") e "Peguei emprestado" ("Quero ver o que peguei emprestado e os prazos"). Depois, os campos de hoje (e-mail, nome de usuário, senha e confirmação).
- Em "Peguei emprestado" aparece também o campo opcional **"Código do convite"**. Se informado e válido, a ligação é feita junto com a criação da conta. Se inválido, nada é salvo e aparece a mensagem do código (os erros aparecem juntos, como hoje).
- Ordem dos erros: primeiro os de preenchimento, juntos e com 422 (inclusive "Código de convite inválido ou expirado"); só sem esses, e-mail ou nome de usuário já usados, com 409, como hoje.
- API: `POST /auth/criar-conta` ganha `tipo` (`"dono"` ou `"peguei_emprestado"`, obrigatório) e `codigo_convite` (opcional, só aceito com `peguei_emprestado`). Mandar `perfil` continua dando 422 "Dados inválidos".

### Convite (no contato, lado do dono)

- No detalhe/lista de contatos, o dono clica em **"Gerar convite"** e vê o código e um texto pronto para copiar: "Use o código K7PM-29QX no Empresta Aí para ver o que você pegou emprestado de <username do dono>. Vale até DD/MM/AAAA."
- Código: 8 caracteres de um alfabeto sem letras e números confundíveis (sem 0/O, 1/I/L), exibido como `XXXX-XXXX`; na digitação, aceita minúsculas, espaços e sem o hífen.
- Vale **7 dias** e **uma única vez**. Gerar de novo troca o código (o antigo deixa de valer). Exige a permissão **editar** de contatos.
- Depois de usado, o contato mostra **"Usa o sistema"** e o botão **"Desfazer ligação"** (com confirmação). Desfeita a ligação, a conta do amigo deixa de ver os empréstimos daquele contato, inclusive o histórico. Um contato liga a no máximo uma conta; uma conta pode estar ligada a contatos de vários donos (e a no máximo um contato de cada dono).
- Enquanto o contato está ligado, não há "Gerar convite": a API recusa com 409 "Este contato já usa o sistema. Desfaça a ligação para gerar outro convite". Desfazer a ligação apaga o convite pendente, se houver.
- A ligação vale para **todo o histórico do contato**, inclusive empréstimos anteriores a ela: o contato representa uma pessoa, e ela vê tudo o que pegou daquele dono (é o pedido: "ver o histórico de devolução dele"). Se o dono ligar a pessoa errada, ele desfaz a ligação.
- Excluir o contato desfaz a ligação (os empréstimos encerrados ficam no histórico do dono como "Contato removido", RN54, e somem da área do amigo).

### Usar o código (lado de quem pegou emprestado)

- Na área "Peguei emprestado", botão **"Tenho um código"** abre uma janela com o campo "Código do convite". Ao confirmar, aparece o aviso "Agora você vê o que pegou emprestado de <username do dono>."
- Mensagens (novas): "Informe o código do convite"; **"Código de convite inválido ou expirado"** (mesma mensagem para inexistente, vencido ou já usado, para não dar pistas); "Você não pode usar o convite de um contato seu"; "Sua conta já está ligada a um contato deste dono".
- Proteção contra tentativa e erro: depois de 10 códigos errados em 1 hora, a conta (ou o visitante, no criar conta, pelo IP) recebe "Muitas tentativas. Tente novamente mais tarde" (429) até passar a hora. (Escolha do Claude; ver "Deixado ao construtor".)

### Área "Peguei emprestado"

- Duas seções:
  - **"Em aberto"**: cartões no mesmo estilo dos do Início (RN80): foto do objeto (ou ícone da categoria), nome do objeto, **"de <username do dono>"**, data limite com o prazo e a situação. Ordem por data limite.
  - **"Histórico"**: empréstimos encerrados (devolvidos e não devolvidos), do mais recente para o mais antigo, em lista.
- Clicar num empréstimo abre o detalhe (só leitura, exceto "Informar devolução", abaixo): objeto (com foto), dono (username e e-mail, para contato), data do empréstimo, data limite (com renovações), situação e prazo, estado na saída e no retorno, data da devolução e dias de atraso, observação, justificativa da devolução, motivo da não devolução, renovações, a observação do objeto e as fotos da devolução. A única ação é "Informar devolução".
- Prazos e situação usam o calendário de dias não úteis **da conta do dono** (RN57, RN78), igual ao que o dono vê.
- Vazio: "Você ainda não tem empréstimos ligados à sua conta. Peça ao dono o código do convite." com o botão "Tenho um código". Sem empréstimos em aberto: "Nenhum empréstimo em aberto". Sem histórico: "Nenhum empréstimo encerrado".
- Não aparece: o nome que o dono deu ao contato, telefone, e-mail e observação do contato, outros objetos, contatos e empréstimos do dono.

### Devolução informada com foto

- **Quem pegou emprestado** (empréstimo em aberto, Vigente ou Atrasado, sem aviso pendente): botão **"Informar devolução"** → janela com **foto do objeto (obrigatória**, mesmas regras da RN79: JPEG, PNG ou WebP até 5 MB, tratada e sem metadados), **data da devolução** (padrão hoje, não futura nem antes da data do empréstimo) e **comentário** opcional (até 500). Mensagens: "Anexe uma foto do objeto" e as da foto (RN79) e da data (as da devolução de hoje, RN32–RN34).
- O empréstimo fica com **"Devolução informada"**, um aviso que **não encerra** o empréstimo: a situação continua calculada como hoje (Vigente ou Atrasado) até o dono confirmar. Na confirmação, a data da devolução é a **data informada** por quem devolveu, e os dias de atraso são contados até ela, para que a demora do dono em confirmar não prejudique quem devolveu.
- **Dono:** o empréstimo mostra a faixa "Devolução informada por <username> em DD/MM/AAAA" com a foto e o comentário, nos cartões do Início (tag "Devolução informada"), na lista e no detalhe do empréstimo. Botões:
  - **"Confirmar devolução"**: abre a janela de devolução de hoje **já preenchida** (data = a informada; estado no retorno = o de saída; "solicitada pelo dono" desmarcado). Ao clicar em Confirmar, registra a devolução (RN32–RN37, mesmas regras e mensagens), e a foto passa a ser a foto da devolução. O dono pode mudar os campos antes de confirmar.
  - **"Recusar aviso"** (com confirmação): o aviso some e o empréstimo volta a ficar só em aberto; quem pegou emprestado vê "O dono não confirmou a devolução informada em DD/MM/AAAA" e pode informar de novo.
- Enquanto há aviso pendente, o dono ainda pode registrar não devolução, renovar (se Vigente) ou excluir o empréstimo; qualquer encerramento descarta o aviso pendente (a foto fica, se a devolução for confirmada).
- **Amigo que não usa o sistema** (contato sem ligação): nada muda — o dono registra a devolução como hoje e **pode** anexar uma foto da devolução (opcional). (Proposta do Claude.)
- A foto da devolução aparece no detalhe do empréstimo e no histórico do objeto (dono) e no detalhe do empréstimo (quem pegou). Ao lado, a foto do objeto (RN79), para comparar o estado.

### Observação do objeto

- Campo **"Observação"** (opcional, até 500 caracteres, mesmo padrão dos textos livres) no cadastro e na edição do objeto, com a dica "Detalhes técnicos: modelo, voltagem, acessórios, defeitos conhecidos…".
- Aparece no detalhe do objeto (dono) e no detalhe do empréstimo para quem pegou emprestado. Mensagem: "A observação deve ter até 500 caracteres".

### Passar a emprestar

- Conta Contato vê, na área "Peguei emprestado", o botão **"Quero emprestar meus objetos"**. Confirmando ("Sua conta passará a ter objetos, contatos e empréstimos. Continuar?"), o perfil vira Dono, as ligações continuam e o menu completo aparece. O sentido contrário (Dono → Contato) só o administrador faz, pela tela de contas.

### API (resumo)

| Rota | Permissão | O que faz |
|---|---|---|
| `POST /auth/criar-conta` | pública | ganha `tipo` e `codigo_convite` |
| `POST /auth/entrar`, `GET /auth/eu` | — | devolvem também `modulos` (os que a conta pode consultar) |
| `POST /contatos/{id}/convite` | contatos.editar | gera (ou troca) o código → `{codigo, expira_em, texto}` |
| `DELETE /contatos/{id}/ligacao` | contatos.editar | desfaz a ligação (204) |
| contato (lista e detalhe) | — | ganha `usa_o_sistema` (bool) e `convite` (`{codigo, expira_em}` ou `null`, só o vigente) |
| `POST /peguei-emprestado/ligacoes` `{codigo}` | peguei_emprestado.cadastrar | liga a conta ao contato → `{dono: {username}}` |
| `GET /peguei-emprestado` | peguei_emprestado.consultar | `{em_aberto: {itens, mensagem}, historico: {itens, mensagem}, ligacoes: n}` |
| `GET /peguei-emprestado/{emprestimo_id}` | peguei_emprestado.consultar | detalhe só de leitura; empréstimo não ligado à conta = 404 |
| `GET /peguei-emprestado/{emprestimo_id}/foto` | peguei_emprestado.consultar | foto atual do objeto daquele empréstimo (mesmas regras da RN79: `image/webp`, `no-store`) |
| `POST /auth/quero-emprestar` | só perfil Contato | perfil vira Dono → conta atualizada |
| `POST /peguei-emprestado/{emprestimo_id}/devolucao` (multipart: `foto`, `data_devolucao`, `comentario`) | peguei_emprestado.cadastrar | informa a devolução (cria o aviso); 409 se já há aviso pendente ou o empréstimo está encerrado |
| `POST /emprestimos/{id}/devolucao` | emprestimos.editar | como hoje; com aviso pendente, a foto do aviso vira a foto da devolução; aceita também multipart com `foto` opcional (contato sem ligação) |
| `DELETE /emprestimos/{id}/aviso-devolucao` | emprestimos.editar | recusa o aviso (204) |
| `GET /emprestimos/{id}/foto-devolucao`, `GET /peguei-emprestado/{id}/foto-devolucao`, `.../foto-aviso` | consultar do módulo | fotos (WebP, `no-store`) |
| empréstimo (dono) | — | ganha `aviso_devolucao` (`{data, comentario, informado_em, foto: true}` ou `null`), `tem_foto_devolucao`; `acoes.confirmar_devolucao`, `acoes.recusar_aviso` |
| objeto | — | ganha `observacao` (cadastro, edição, detalhe) |

Os itens de `GET /peguei-emprestado` têm só os campos acima (nada de `conta_id` do dono, `contato_id` ou `acoes`).

### Banco

- `perfil_conta` ganha `'Contato'`; `modulo_permissao` ganha `'peguei_emprestado'` (`ALTER TYPE ... ADD VALUE IF NOT EXISTS`). Atenção: o PostgreSQL não deixa usar um valor de enum novo na mesma transação em que foi criado; o `schema.sql` roda dentro de `BEGIN/COMMIT`, então os `ALTER TYPE` e a carga das permissões novas precisam ficar em transações separadas (ex.: um arquivo/etapa à parte rodado antes, ou fora do bloco).
- `contato` ganha `conta_ligada_id uuid NULL REFERENCES conta(id) ON DELETE SET NULL` (`ALTER TABLE ... ADD COLUMN IF NOT EXISTS`), com índice único parcial `(conta_id, conta_ligada_id) WHERE conta_ligada_id IS NOT NULL` e índice em `conta_ligada_id`.
- Tabela nova `convite_contato`: `contato_id` (PK, FK CASCADE), `codigo` (único), `expira_em`, `criado_em`.
- `objeto` ganha `observacao text NULL` (até 500), por `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`.
- Tabela nova `aviso_devolucao`: `emprestimo_id` (PK, FK CASCADE), `data_devolucao`, `comentario`, `foto` (bytea tratada), `informado_em`, `recusado_em` (o último aviso recusado fica para mostrar a mensagem a quem pegou emprestado).
- Tabela nova `emprestimo_foto_devolucao`: `emprestimo_id` (PK, FK CASCADE), `conteudo`, `largura`, `altura`, `atualizada_em`.
- Tabela nova para as tentativas erradas de código (conta ou IP, instante), limpa ao passar 1 hora.
- Tudo idempotente, como manda o `CLAUDE.md` do backend.

### Espec

- RN63/RN64/RN77 revistas (três perfis; criação de conta com escolha). RNs novas para: convite (geração, validade, uso único, troca, desfazer), uso do código e mensagens, área "Peguei emprestado" (o que mostra e o que não mostra; calendário do dono), passar a emprestar, limite de tentativas.
- HUs novas: criar conta como quem pegou emprestado; convidar o contato; ver o que peguei emprestado; informar devolução com foto; confirmar ou recusar a devolução informada; passar a emprestar. HU02/HU04 com a observação; HU10 com a confirmação e a foto opcional. HU01 e HU06/HU07 com os cenários novos.
- Seção 4 (atores) com o Contato; seção 8 com `conta_ligada_id`, Convite e o perfil novo; seção 9 com casos de borda (código vencido, usado, de outro dono; contato excluído; ligação desfeita; dono desativado). Decisões novas: ligação por convite (D44), uma conta por pessoa (D45), o que o Contato vê (D46).
- `FORA DA ESPEC` das permissões (no `CLAUDE.md` do backend) passa a citar o perfil Contato e o módulo novo.

## Deixado ao construtor (decisões do Claude, o dono pode mudar)

- Nome do perfil "Contato"; textos das escolhas na criação de conta e do texto pronto do convite.
- Validade de 7 dias; formato do código; limite de 10 tentativas por hora (e como guardar as tentativas).
- Conta de dono desativada: os empréstimos dela continuam aparecendo para quem pegou emprestado (só leitura). Conta Contato desativada: não entra, como qualquer conta (RN66).
- Layout exato da área "Peguei emprestado" e do convite no contato, seguindo o visual atual e funcionando em 360 px.
- Validade do aviso: não expira; texto e cor da tag "Devolução informada".
- Testes: aceite das HUs novas, aviso de devolução (sem foto recusado; pendente duplicado; confirmação usa a data informada no cálculo do atraso; recusa), observação do objeto, isolamento (um Contato não vê empréstimo de outro, nem por id), convite vencido/usado/trocado, permissões, criação de conta com e sem código, perfil Contato → Dono.
