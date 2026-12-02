# Comunidades (parte 1 do marketplace) — design

Data: 2026-12-01. Primeira de cinco partes que transformam o Empresta Aí num produto comercial. Muda o modelo de contas (RN03, RN63–RN67, RN72, RN77, RN94), as permissões e o banco inteiro; cria comunidades, participação com aprovação e o isolamento entre comunidades. Afeta os dois repositórios (backend e frontend).

## Intenção

Hoje o Empresta Aí é o caderno particular de cada dono. O dono quer torná-lo **comercial**: um produto contratado por grupos de pessoas (um condomínio, uma empresa, uma escola — "comunidade" e "membro" são nomes neutros; condomínio e morador eram só exemplos), em que os membros emprestam e pegam emprestado entre si.

O caminho combinado tem três etapas: **1. comunidades fechadas** (agora), **2. abertura** (vitrine entre comunidades, reputação) e **3. aluguel pago**. A etapa 1 foi dividida em cinco partes, nesta ordem: **1. Comunidades** (este documento), 2. Vitrine, 3. Pedido de empréstimo, 4. Fila de reserva, 5. Conversa entre membros sobre um objeto. Integração com WhatsApp vem depois de tudo isso.

Esta parte cria a base: quem pertence a qual comunidade, quem administra cada uma e a garantia de que **uma comunidade nunca enxerga nem altera nada de outra**.

## Decisões do dono

- **Um banco de dados só**, com a comunidade gravada em cada registro (não um banco por cliente), para que as etapas 2 e 3 sejam acréscimos e não reescrita.
- **Comunidades são independentes**: nenhuma ação, dado ou regra de uma comunidade afeta outra — usuários, objetos, empréstimos, bloqueios, nada.
- **Isolamento em duas camadas** (abordagem B): filtro no código **e** Row-Level Security no PostgreSQL.
- **Papéis:**
  - **Administrador da plataforma** = a equipe de TI que desenvolve e opera o sistema. **Acesso a tudo e a todos**: cria comunidades, indica administradores, entra em qualquer comunidade e conta.
  - **Administrador da comunidade**: administra tudo dentro da própria comunidade (aprova cadastros, membros, permissões, suporte como na RN72) e não vê nada de fora dela.
  - **Membro**: empresta e pega emprestado dentro das comunidades em que foi aprovado.
- **Endereço único** para todos. **Uma conta por pessoa, que pode participar de várias comunidades.**
- **Na criação da conta, a pessoa escolhe a comunidade**; o cadastro fica **pendente até o administrador da comunidade aprovar**.
- **Regras de devolução seguem o calendário do dono** (feriados, pontos facultativos e outras datas não úteis, RN57, RN78) — sem regras por objeto. O dono pode pedir o objeto de volta ou deixar de emprestar a qualquer momento.

## Objetivos, não objetivos e anti-objetivos

- **Objetivos:** comunidades criadas pela plataforma; participação conta ↔ comunidade com papel e situação; criação de conta com escolha da comunidade e aprovação; pedir para participar de outra comunidade; escolher a comunidade em que se está trabalhando; isolamento por código e por RLS em todas as tabelas de dados; dados atuais migrados sem perda; espec atualizada.
- **Não objetivos (nesta parte):** vitrine, pedido de empréstimo, fila de reserva, conversa, WhatsApp (partes 2–5 e depois); qualquer coisa entre comunidades (etapa 2); cobrança, planos e pagamento (etapa 3); a própria comunidade se cadastrar sozinha (quem cria é a plataforma); confirmação de e-mail; notificação por e-mail; apagar dados de membro removido.
- **Anti-objetivos (seria fracasso mesmo funcionando):**
  - qualquer dado de uma comunidade aparecer, ser alterado ou influenciar outra — inclusive por id adivinhado, `?conta=` ou cabeçalho forjado, ou consulta que esqueceu o filtro;
  - o administrador de uma comunidade descobrir de quais outras comunidades um membro participa, ou derrubar a pessoa numa comunidade que não é a dele (desativar a conta, trocar a senha);
  - perder ou misturar os dados atuais na migração.

## Abordagens consideradas

| | Isolamento | Por que sim / não |
|---|---|---|
| A | Filtro por `comunidade_id` só no código, como o `filtro_conta` de hoje | Barato e no padrão do projeto, mas um filtro esquecido numa consulta futura vira vazamento entre clientes |
| **B (escolhida)** | A + **Row-Level Security** do PostgreSQL: o banco recebe a comunidade do pedido e recusa linhas de outra | A promessa "nenhuma comunidade interfere na outra" vira garantia do banco; mais trabalho no início (políticas e testes) |
| C | Um schema do PostgreSQL por comunidade | Atrapalha a conta com várias comunidades e a etapa 2; cada mudança no `schema.sql` repetida N vezes. Descartada |

| | Banco | |
|---|---|---|
| **Um só (escolhido)** | `comunidade_id` nos registros | Etapas 2 e 3 viram acréscimos |
| Um por comunidade | | Isolamento físico, mas operação N vezes maior e etapa 2 vira reescrita. Descartado |

| | Contas | |
|---|---|---|
| **Uma conta, várias comunidades (escolhido)** | Tabela de participação | Um login; prepara a etapa 2 |
| Uma conta por comunidade | `comunidade_id` na conta | Pessoa duplicada; descartado |

## Como funciona

### Modelo de dados

- **`comunidade`** (nova): `id` (uuid), `nome` (obrigatório, único sem diferenciar maiúsculas), `ativa` (bool), `criado_em`.
- **`participacao`** (nova): `conta_id`, `comunidade_id`, `papel` (enum novo `papel_comunidade`: `Administrador`, `Membro`), `situacao` (enum novo: `Pendente`, `Aprovada`, `Suspensa`), `pedido_em`, `decidido_em`, `decidido_por`. Única por (conta, comunidade). Os campos de pontos facultativos que hoje estão na `conta` (`carnaval_nao_util`, `cinzas_nao_util`, `corpus_christi_nao_util`) **passam para a participação**: o calendário do dono é por comunidade.
- **`conta`**: ganha `administrador_plataforma` (bool, padrão falso). O campo `perfil` deixa de ser usado pelas regras (o papel passa a ser da participação); o builder decide se remove a coluna ou a deixa sem uso nesta parte.
- **`comunidade_id` (NOT NULL, referência a `comunidade`)** em todas as tabelas de dados: `objeto`, `objeto_foto`, `contato`, `convite_contato`, `emprestimo`, `renovacao`, `aviso_devolucao`, `emprestimo_foto_devolucao`, `data_nao_util`, `ponto_facultativo_ajuste`, `ponto_facultativo_data`, `tentativa_convite`. Inclusive nas tabelas "filhas" (foto, renovação, aviso), para que a política de RLS de cada tabela não dependa de junção. Chaves estrangeiras compostas, no padrão de `contato_id_conta_unico`, garantem que o filho tem a mesma comunidade do pai (ex.: empréstimo, objeto e contato da mesma comunidade, como a RN73 faz com a conta).
- **`permissao_perfil`** passa a ser **por comunidade**: chave (comunidade, papel, módulo). O administrador de uma comunidade muda as permissões só da dele. Comunidade nova recebe os padrões. Os 5 módulos de hoje continuam.

### Isolamento (abordagem B)

- **Comunidade do pedido:** o frontend manda a comunidade em que se está trabalhando no cabeçalho **`X-Comunidade: <id>`** em todo pedido de dados (como `comConta` faz com `?conta=`; o CORS libera o cabeçalho). Uma dependência nova (junto do `exigir_permissao`) confere que a conta tem participação **Aprovada** nessa comunidade, e que a comunidade está ativa — ou que é administrador da plataforma —, e então executa na conexão do pedido `set_config('app.comunidade_id', <id>, true)` (vale só na transação do pedido). Sem cabeçalho, ou com comunidade em que a conta não está aprovada: 403 "Você não tem permissão para esta ação" (o mesmo texto de hoje; não revela se a comunidade existe).
- **Filtro no código:** toda consulta de dados filtra também por `comunidade_id` (o `Acesso` ganha a comunidade, e `filtro_conta` passa a incluí-la). `?conta=` só aceita contas com participação na comunidade do pedido.
- **RLS:** em todas as tabelas de dados, `ENABLE` **e `FORCE ROW LEVEL SECURITY`** (a API conecta como dona das tabelas — `empresta` no local, o dono do banco no Neon —, e sem `FORCE` a dona ignora as políticas). Política única por tabela, para leitura e escrita: `comunidade_id = current_setting('app.comunidade_id', true)::uuid`. Sem a variável, nenhuma linha aparece e nenhuma gravação passa.
- **Administrador da plataforma:** dentro de uma comunidade, trabalha como os outros (a variável é a comunidade escolhida). **Não existe exceção na política** para ele: nesta parte nenhuma tela lê dados de várias comunidades de uma vez (as telas da plataforma só usam `conta`, `comunidade` e `participacao`), então as políticas das tabelas de dados aceitam **apenas** `app.comunidade_id`. *(Decisão do Claude, após a revisão: uma exceção "plataforma vê tudo" no RLS seria justamente o caminho de vazamento que a abordagem B quer fechar. Relatórios entre comunidades, se vierem, terão desenho próprio.)*
- **Tabelas de plataforma** (`conta`, `comunidade`, `participacao`) ficam **fora do RLS** — são lidas antes de saber a comunidade (login, criação de conta) — e são filtradas no código, com testes. `permissao_perfil` é por comunidade e entra no RLS.
- **Conexões à parte:** a gravação de `tentativa_convite` usa outra conexão (`db.conectar()` em `peguei_emprestado.py`); ela também precisa definir a variável.
- **Testes do isolamento:** além de testes por rota (comunidade A não vê, não altera e não usa id de B), um teste que roda uma consulta **sem filtro** com a variável de A e prova que nenhuma linha de B volta — essa é a prova de que o RLS funciona.

### Papéis e o que cada um faz

| Ação | Plataforma | Admin da comunidade | Membro |
|---|---|---|---|
| Criar comunidade, ativar/desativar comunidade | ✔ | | |
| Indicar administradores de uma comunidade | ✔ | ✔ (na dele) | |
| Aprovar/recusar participação, suspender e reativar membro | ✔ | ✔ (na dele) | |
| Permissões dos papéis | ✔ | ✔ (na dele) | |
| Trabalhar nos dados de outro membro (RN72) | ✔ | ✔ (na dele) | |
| Desativar/reativar a **conta**, redefinir senha | ✔ | | |
| Emprestar, pegar emprestado, calendário, "Peguei emprestado" | ✔ | ✔ | ✔ |

- O administrador da comunidade **nunca mexe na conta** (desativar, senha), porque isso derrubaria a pessoa em outras comunidades. Ele só mexe na participação.
- Não é possível suspender, rebaixar ou remover o **último administrador aprovado** de uma comunidade (como a RN67 faz hoje com o sistema).
- Os perfis **Dono e Contato deixam de existir** como perfis: todo membro pode emprestar e pegar emprestado. "Quero emprestar meus objetos" (RN94) perde o sentido e sai.
- O administrador da comunidade **não vê de quais outras comunidades** um membro participa.

Decisões do Claude, após a revisão (para o dono conferir):

- **Primeiro administrador de uma comunidade nova:** a plataforma, na tela Comunidades, indica uma **conta já existente** (busca por e-mail ou nome de usuário), que ganha na hora participação **Aprovada** como Administrador; ou cria uma conta nova já com essa participação. A tela **Contas** (HU18) continua da plataforma: cria contas (sempre com uma comunidade e um papel iniciais, no lugar do antigo `perfil`), desativa/reativa e redefine senha.
- **Promover a administrador da comunidade:** o administrador da comunidade (ou a plataforma) promove ou rebaixa **só membros já Aprovados** dela.
- **Administrador da plataforma dentro de uma comunidade em que não participa:** usa as permissões do papel **Administrador daquela comunidade**; não tem dados próprios ali — cadastra e altera só nos dados de um membro escolhido em "Trabalhando na conta" (sem conta escolhida, as telas de dados juntam os membros, como hoje para o administrador, e cadastrar pede a escolha de uma conta). Não aparece na lista de Membros nem em "Trabalhando na conta" dessa comunidade, a não ser que participe dela.
- **Dar e tirar `administrador_plataforma`:** só outro administrador da plataforma, na tela Contas. Vale a regra da RN67 no nível da plataforma: não é possível desativar nem rebaixar o **último administrador da plataforma ativo** ("É preciso manter pelo menos um administrador da plataforma ativo").

### Criar conta e participar (muda a RN77)

- **Criar conta:** e-mail, nome de usuário, senha, confirmação e **Comunidade** — campo de busca que mostra comunidades ativas cujo nome contém o texto digitado, a partir de 3 letras. A escolha de "Sou dono"/"Peguei emprestado" e o código de convite saem da criação de conta.
- Depois de criar: "Cadastro enviado. Aguarde a aprovação do administrador da comunidade <nome>." A conta nasce com uma participação **Pendente**, papel Membro.
- **Busca de comunidades:** rota pública nova (sem login), que devolve só `id` e `nome` das comunidades ativas, com no mínimo 3 letras e no máximo 10 resultados. É a quarta rota pública; o `test_rotas_protegidas.py` passa a aceitá-la.
- **Entrar:**
  - com ao menos uma participação Aprovada (em comunidade ativa): entra; se tiver mais de uma, começa na última usada (ou na primeira, por nome);
  - só com participações Pendentes: "Seu cadastro ainda está aguardando aprovação" e não entra;
  - sem nenhuma participação ativa (todas recusadas, suspensas ou em comunidades desativadas) e sem ser da plataforma: entra numa tela única **"Participar de uma comunidade"**, com a mesma busca;
  - conta desativada pela plataforma: como hoje (RN66).
- **Participar de outra comunidade:** a partir da conta, "Participar de outra comunidade" com a mesma busca; cria participação Pendente. Pedir de novo numa comunidade com participação Pendente ou Aprovada não faz nada novo; depois de recusada, pode pedir de novo.
- **Aprovação:** o administrador da comunidade vê "Cadastros pendentes" (nome de usuário, e-mail, data do pedido) com Aprovar e Recusar; com pendentes, um destaque no painel dele leva à lista. Recusar apaga a participação.
- **Suspender** um membro: ele deixa de entrar naquela comunidade; os objetos, contatos e empréstimos dele ficam guardados e voltam com a reativação (como a RN66 faz com a conta).

### Comunidade em que se está trabalhando (frontend)

- O seletor discreto do rodapé do menu lateral ganha o passo **"Comunidade"** antes de **"Trabalhando na conta"**. Aparece para quem participa de mais de uma comunidade, e para a plataforma (que vê todas). "Trabalhando na conta" continua só para administradores (da comunidade ou da plataforma) e lista só os membros da comunidade escolhida.
- A escolha fica guardada na sessão do navegador, como a conta de trabalho hoje. Trocar de comunidade volta para o Início e zera a conta de trabalho.
- Todas as telas (Início, Objetos, Contatos, Empréstimos, Configurações, Peguei emprestado) mostram só a comunidade escolhida.
- Telas novas: **Membros** (admin da comunidade: pendentes, ativos, suspensos, papel), **Comunidades** (plataforma: criar, renomear, ativar/desativar, indicar administrador), **Minhas comunidades** (todos: lista com a situação de cada uma e "Participar de outra comunidade"). "Contas" (HU18) vira tela da plataforma.

### Quem pegou emprestado (RN81–RN93) dentro da comunidade

- Contatos, convites e ligações passam a ser da comunidade. O código de convite **só vale dentro da comunidade em que a pessoa está trabalhando** (o RLS só enxerga os convites dela); código de outra comunidade dá "Código de convite inválido ou expirado", sem revelar que ela existe. *(Decisão do Claude, após a revisão: procurar o código em todas as comunidades exigiria uma consulta fora do RLS, uma exceção ao isolamento. Na tela "Tenho um código", uma dica lembra em qual comunidade a pessoa está. Com o pedido de empréstimo da parte 3, o contato passa a nascer já ligado, e o convite perde importância.)*
- A área "Peguei emprestado" mostra só os empréstimos da comunidade escolhida.

### Migração dos dados atuais

No `schema.sql`, de forma idempotente (o projeto não tem ferramenta de migração; tudo roda a cada subida):

1. Cria a comunidade **"Comunidade inicial"** se não houver nenhuma.
2. Cada conta existente ganha participação **Aprovada** nela: contas `Administrador` → papel Administrador **e** `administrador_plataforma = true`; `Dono` e `Contato` → Membro. Os pontos facultativos da conta vão para a participação.
3. Preenche `comunidade_id` em todas as linhas de dados com a comunidade inicial (`UPDATE ... WHERE comunidade_id IS NULL`) e só depois aplica `NOT NULL`.
4. Copia as permissões atuais para a comunidade inicial (Administrador → Administrador; Dono → Membro).
5. Liga o RLS por último.

Novos valores de enum vão no `tipos.sql`, como manda o `CLAUDE.md`. O primeiro administrador criado pelo `.env` (RN65) passa a ser administrador da plataforma.

### Espec

A `espec.md` (backend, com cópia em `frontend/docs/espec.md`) recebe: HUs novas (criar comunidade, aprovar participação, participar de outra comunidade, escolher comunidade), RNs novas para comunidade, participação, papéis e isolamento, decisões novas (D48 em diante, com as abordagens acima) e revisão das RN03, RN63–RN67, RN72, RN77, RN94, HU18–HU20. As mensagens novas entram lá, que é a fonte delas. Os `CLAUDE.md` dos dois repositórios são atualizados (contrato da API, perfis, isolamento).

## Restrições

- PostgreSQL com psycopg2 e SQL puro, sem ORM; `schema.sql` idempotente; valor novo de enum só no `tipos.sql`.
- Produção no Neon (usuário dono, não superusuário) e Render; o RLS precisa funcionar com o usuário da API, sem `BYPASSRLS`.
- Testes do backend com pytest num banco descartável criado pelo usuário com `CREATEDB` (não superusuário, então o RLS vale nos testes); frontend com Vitest.
- Regras de SQL seguro do `CLAUDE.md` continuam (parâmetros, `sql.Identifier`, `test_sql_seguro.py`).
- Commits e push só pelo dono.

## Deixado para o builder

- Remover a coluna `conta.perfil` ou deixá-la sem uso.
- Como compor o `Acesso` com a comunidade (estender a classe ou criar outra dependência), desde que toda rota de dados passe pelas duas camadas.
- Nome exato da comunidade inicial e das rotas novas, seguindo o estilo das atuais (`/comunidades`, `/comunidades/busca`, `/participacoes`…).
- Ordem das tarefas, desde que o RLS seja ligado depois da migração e os testes de isolamento venham junto.
