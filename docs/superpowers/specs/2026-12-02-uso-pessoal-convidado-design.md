# Uso pessoal (dono sem comunidade) e acesso de convidado (quem pegou emprestado) — desenho e contrato

Data: 02/12/2026. Pedido do dono (Victor): "o foco principal é o dono gerenciar os empréstimos que ele
fez. Ele também pode optar por não entrar em nenhuma comunidade para fazer um empréstimo avulso" e
"a pessoa que pegou emprestado [deve] conseguir acessar o sistema sem estar em nenhuma comunidade
para registrar sua devolução".

## Ideia

Por baixo, tudo continua dentro de comunidades (RN99, RLS, `X-Comunidade` intactos). Duas novidades:

1. **Uso pessoal** — uma comunidade marcada `pessoal = true`, criada automaticamente para UMA conta,
   que é a administradora e a única participante. Na tela ela se chama **"Uso pessoal"**; nunca aparece
   como "comunidade" para o usuário.
2. **Convidado** — a conta ligada a um contato (pelo código do convite, RN81–RN85) ganha acesso **só à
   área "Peguei emprestado"** na comunidade desse contato, sem participação, sem aprovação. Vale para
   qualquer comunidade (pessoal ou não).

## Parte 1 — Uso pessoal

- Banco: `comunidade.pessoal boolean NOT NULL DEFAULT false`, `comunidade.dono_pessoal_id uuid NULL
  REFERENCES conta(id) ON DELETE CASCADE`, índice único parcial: um uso pessoal por conta. Nome gravado:
  `"Uso pessoal de <username>"` (o índice único de nome continua valendo; usernames são únicos).
- Criada com as permissões padrão (como toda comunidade nova) e participação **Aprovada, papel
  Administrador** da conta.
- Comunidade pessoal: não aparece em `GET /comunidades/busca`; `POST /participacoes` nela → 422
  "Escolha a comunidade"; não aceita `POST /comunidades/{id}/administradores`. Na tela "Comunidades" da
  plataforma aparece com a marca `pessoal: true` (a plataforma pode ativar/desativar como as outras;
  não renomeia — `PATCH` de nome em pessoal → 422 "O uso pessoal não pode ser renomeado").
- **Criar conta** (`POST /auth/criar-conta`) passa a aceitar **um** de três modos, no campo `modo`:
  - `"comunidade"` (padrão, comportamento atual): `comunidade_id` obrigatório; participação Pendente; não entra.
  - `"pessoal"`: sem `comunidade_id`; cria a conta + uso pessoal; resposta 201 `{id, email, username,
    modo: "pessoal", comunidade: {id, nome: "Uso pessoal"}}`; a tela entra logo em seguida (chama `/auth/entrar`).
  - `"convite"`: `codigo_convite` obrigatório (formato livre como no "Tenho um código": com ou sem hífen,
    maiúsculas/minúsculas); cria a conta e já faz a ligação ao contato (mesmas regras de `ligar`); resposta
    201 `{id, email, username, modo: "convite", comunidade: {id, nome}, dono: {username}}`; a tela entra logo em seguida.
    Código inválido/expirado → 422 "Código de convite inválido ou expirado" junto com os outros erros; o
    limite de tentativas por IP (RN85) continua valendo → 429.
  - `modo` inválido → 422 "Dados inválidos". Campos do outro modo são ignorados.
- Quem já tem conta cria o seu uso pessoal com `POST /uso-pessoal` (logado, sem `X-Comunidade`) → 201
  `{comunidade: {id, nome: "Uso pessoal"}}`; já tem → 200 com o mesmo. Conta da plataforma também pode.
- Quem tem uso pessoal pode pedir participação em outras comunidades normalmente (RN103) e vice-versa.
- **Sessão** (`conta.comunidades[]` em `/auth/entrar` e `/auth/eu`): cada item ganha `pessoal: bool` e
  `convidado: bool`. Para o uso pessoal, `nome: "Uso pessoal"`. Ordem: uso pessoal primeiro, depois as
  comunidades por nome, depois as de convidado.
- No uso pessoal a "vitrine", "Membros" e "Permissões" não fazem sentido: a API continua respondendo
  (é admin da própria), mas o menu os esconde (ver frontend). A plataforma **não** lista o uso pessoal
  de ninguém em `conta.comunidades` (a lista "todas as comunidades ativas" da plataforma exclui as
  pessoais, exceto o próprio uso pessoal dela).

## Parte 2 — Convidado

- Quem é convidado em uma comunidade C: conta que é `conta_ligada_id` de algum contato de C (contato de
  conta com participação Aprovada em C), e que **não** tem participação Aprovada em C.
- Como `contato` está sob RLS, crie uma tabela **fora do RLS** que espelhe as ligações:
  `ligacao_convidado (conta_id uuid, comunidade_id uuid, contato_id uuid PRIMARY KEY, ligado_em)` —
  mantida em `ligar` (inclusive no modo convite do criar conta), em "Desfazer ligação"
  (`DELETE /contatos/{id}/ligacao`) e na exclusão do contato (FK `ON DELETE CASCADE` para contato não é
  possível se contato é RLS? — use trigger ou faça no código; escolha e teste). Migração: preencher a
  tabela a partir dos contatos já ligados (o `schema.sql` roda com a variável do RLS vazia: faça o
  preenchimento num bloco que percorre as comunidades definindo `app.comunidade_id`, ou numa função
  SECURITY DEFINER — o que funcionar com FORCE RLS; teste num banco com dados).
- **Busca do código sem comunidade**: o código precisa ser achado sem saber a comunidade. Crie também
  uma tabela fora do RLS `convite_indice (codigo text PRIMARY KEY, comunidade_id uuid NOT NULL)` mantida
  junto com `convite_contato` (gerar, gerar de novo, apagar, expirar). `conferir_codigo` usa o índice para
  descobrir a comunidade, define `app.comunidade_id` e segue como hoje.
- `comunidade_atual` (seguranca.py): aceita também convidado. Para ele, `Comunidade.papel = "Convidado"`,
  `participa = False`, e `exigir_permissao` dá a ele **só** `peguei_emprestado` com `consultar` e
  `cadastrar` (o que hoje permite listar, detalhar, fotos e informar devolução); qualquer outro módulo/
  operação → 403 "Você não tem permissão para esta ação". `?conta=` → 403. Rotas fora de `exigir_permissao`
  que usam `comunidade_atual` (vitrine `/comunidade/objetos…`, `/pedidos…`, `/participacoes`, `/permissoes`,
  `/painel`) → 403 para convidado. Confira cada rota que depende de `comunidade_atual`.
- Sessão: `conta.comunidades[]` inclui as comunidades em que é convidado: `{id, nome, papel: "Convidado",
  modulos: ["peguei_emprestado"], pessoal, convidado: true}`. Nome exibido: se a comunidade é pessoal,
  `"Empréstimos de <username do dono>"`; senão, o nome da comunidade.
- Entrar: conta só com acesso de convidado entra normalmente (não é mais "aguardando aprovação"); a regra
  do 401 "Seu cadastro ainda está aguardando aprovação" vale só quando não há NENHUMA comunidade (nem
  pessoal, nem convidado) e há pendentes.
- **"Tenho um código" sem comunidade**: `POST /convites/usar {codigo}` (logado, **sem** `X-Comunidade`) →
  200 `{comunidade: {id, nome (como na sessão)}, dono: {username}}`; mesmas mensagens e limites de
  `POST /peguei-emprestado/ligacoes` (que continua existindo). Esta rota vale em qualquer comunidade.
  Já é membro aprovado daquela comunidade: funciona igual (vira ligação; acesso continua de membro).
- Desfazer ligação / excluir contato: o convidado perde o acesso àquela comunidade no próximo pedido
  (403). Os dados do empréstimo continuam do dono.
- Isolamento: o convidado nunca vê dado da comunidade além dos empréstimos dos contatos ligados à conta
  dele (o que a área "Peguei emprestado" já filtra).

## Frontend

- **Criar conta** (`CriarConta.tsx`): primeiro passo com três opções (botões/radio grandes):
  "Quero controlar meus empréstimos" (modo `pessoal`), "Recebi um código de convite" (modo `convite`) e
  "Quero entrar numa comunidade" (modo `comunidade`, a tela atual com a busca). Campos comuns: e-mail,
  nome de usuário, senha, confirmação. Modo convite: campo "Código do convite". Nos modos pessoal e convite,
  após o 201 entra direto (`entrar(login, senha)`) e vai para `/` (pessoal) ou `/peguei-emprestado` (convite).
  Modo comunidade: mensagem atual "Cadastro enviado. Aguarde…".
- **Menu** (`Casca.tsx`): na comunidade escolhida com `pessoal: true`, esconda "Objetos da comunidade",
  "Membros" e "Permissões" (e o seletor "Trabalhando na conta"). Com `convidado: true`, o menu é só
  "Peguei emprestado" e "Minhas comunidades". O seletor "Comunidade" mostra os nomes vindos da sessão
  ("Uso pessoal", "Empréstimos de victor", "Condomínio Jardim") e aparece quando há mais de uma entrada.
  Convidado cai em `/peguei-emprestado` ao entrar (já acontece para quem não consulta empréstimos — confira).
- **"Participar de uma comunidade"** (conta sem nenhuma entrada): além da busca, botões "Usar só para os
  meus empréstimos" (`POST /uso-pessoal`, depois recarrega a sessão com `/auth/eu` e vai para `/`) e
  "Tenho um código" (`POST /convites/usar`, recarrega a sessão e vai para `/peguei-emprestado` da comunidade
  devolvida — escolha essa comunidade).
- **"Minhas comunidades"**: lista o uso pessoal ("Uso pessoal") e as de convidado ("Convidado — só Peguei
  emprestado"); botão "Criar meu uso pessoal" quando a conta não tem; e o "Tenho um código" (mesma rota).
- **"Tenho um código"** dentro de "Peguei emprestado" passa a usar `POST /convites/usar` (vale para qualquer
  comunidade); depois recarrega a sessão e, se a comunidade devolvida for outra, troca para ela.
- **Comunidades** (plataforma): marca "Pessoal" na linha; sem "Indicar administrador" e sem renomear nela.
- Responsivo até 360px; sem setState síncrono em useEffect; testes Vitest com `apiFalsa`/`montarLogado`
  (adapte `montarLogado` para aceitar entradas `pessoal`/`convidado`).
