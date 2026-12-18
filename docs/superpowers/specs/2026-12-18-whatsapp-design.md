# Avisos e menu pelo WhatsApp (WAHA + simulador) — desenho

Data: 18/12/2026. Pedido do dono (Victor): "não gostaria de uma IA integrada no início, apenas disponibilizar algumas
mensagens pro usuário, ou pra pessoa que pegou emprestado [...] E ficaria também uma lista de opções: Quero emprestar,
Quero pegar emprestado, Quero reservar, Quero devolver [...] algo relativamente simples [...] que pode ser usado na minha
própria máquina para demonstração." Depois: testar e demonstrar **sem precisar de chip de testes**.

## Intenção

Tirar o WhatsApp do "fora do escopo" (espec, seção do marketplace) com o mínimo de complexidade: o sistema **avisa**
dono e quem pegou emprestado quando algo acontece, e responde a um **menu numerado** com informação e **links para a
tela certa** do sistema. A ação continua acontecendo nas telas (as regras não são duplicadas na conversa).
Uso: demonstração acadêmica, na máquina do dono.

## Objetivos / não objetivos / anti-objetivos

- **Objetivos:** avisos automáticos dos eventos de empréstimo e de pedido; menu numerado (1–4) que identifica a pessoa
  pelo telefone; **simulador** local (padrão para testes e apresentação, sem número nenhum); **WAHA** real pronto para
  ligar com o número pessoal do dono (QR code), trocando só a configuração.
- **Não objetivos:** IA/atendente; executar ações pela conversa (registrar, reservar, devolver no chat); botões/listas
  clicáveis (não funcionam de forma confiável na API não oficial); lembrete agendado de vencimento (fica para depois —
  exigiria tarefa agendada); deploy do WAHA na nuvem; MCP (o backend fala com o WAHA por HTTP).
- **Anti-objetivos (seria fracasso mesmo funcionando):** um WhatsApp fora do ar ou lento atrapalhar o registro de um
  empréstimo; os testes automáticos enviarem mensagem de verdade; o menu mostrar dados de uma pessoa a outra
  (telefone de quem escreve casando com a conta errada); mandar aviso a quem pediu para não receber.

## Abordagens consideradas

| Opção | Como | Por que não / por que sim |
|---|---|---|
| A. Só avisos | eventos → mensagem | Simples, mas sem o menu pedido. |
| **B. Avisos + menu que orienta (escolhida)** | menu numerado responde com informação e link | Dá a experiência de menu sem duplicar regras nem guardar estado de conversa. |
| C. Menu que executa ações | conversa passo a passo | Máquina de estados, confirmações, fotos, validações repetidas — complexo demais agora. |

Sobre o número: WAHA sempre precisa de uma conta de WhatsApp real ligada por QR code. Escolha do dono: **simulador como
modo padrão** + **WAHA pronto para ligar com o número pessoal** (risco de bloqueio baixo com pouco volume, mas não zero;
para testar o menu real é preciso outra pessoa mandando mensagem). API oficial da Meta descartada (não é WAHA, exige
conta de desenvolvedor, modelos aprovados e endereço público).

## Decidido pelo dono

- Opção B; sem IA; menu numerado com as 4 opções na ordem acima; simulador + WAHA; roda na máquina dele.

## Desenho (proposta — o construtor segue isto; pontos marcados "construtor decide" ficam com ele)

### Configuração (`backend/.env`, documentada em `.env.example`)
- `WHATSAPP_MODO` = `desligado` (padrão; testes) | `simulador` | `waha`.
- `WAHA_URL` (ex.: `http://localhost:3000`), `WAHA_API_KEY`, `WAHA_SESSAO` (padrão `default`, única sessão do WAHA Core),
  `WHATSAPP_WEBHOOK_SEGREDO` (chave HMAC do webhook), `FRONTEND_URL` (base dos links nas mensagens; padrão
  `http://localhost:5173`).
- `backend/docker-compose.waha.yml`: imagem `devlikeapro/waha` (motor padrão WEBJS), porta 3000, volume para a sessão
  não pedir QR a cada subida, webhook apontando para `http://host.docker.internal:8000/whatsapp/webhook` só com o evento
  `message` e a chave HMAC. Passo a passo (subir, abrir o painel do WAHA, ler o QR) no `backend/CLAUDE.md`/README.
  O construtor confere na documentação atual do WAHA os nomes exatos das variáveis, rotas (`/api/sendText`,
  `chatId` = `<número>@c.us`) e cabeçalho do HMAC.

### Telefones e consentimento
- **Conta** ganha `telefone` (opcional, mesmo formato e validação do contato, RN12) e `avisos_whatsapp boolean NOT NULL
  DEFAULT false` (só recebe se ligar). Nova tela **"Minha conta"** (aberta pelo cartão da conta no rodapé do menu) com
  telefone e "Quero receber avisos pelo WhatsApp". Rota nova `PATCH /auth/eu` {telefone, avisos_whatsapp} (logado,
  sem `X-Comunidade`); `/auth/eu` e `/auth/entrar` passam a devolver os dois campos.
- **Contato** ganha `avisar_whatsapp boolean NOT NULL DEFAULT true` ("Avisar este contato pelo WhatsApp" no modal do
  contato). Se o contato tem conta ligada, vale o telefone e a escolha **da conta**; senão, o telefone do contato.
- Telefone **único por conta** quando preenchido (para o menu saber quem escreve). Normalização: só dígitos, com DDI 55
  quando vier sem; comparação que aceita o número com e sem o 9º dígito (o WhatsApp às vezes identifica números
  brasileiros sem ele).
- Responder **SAIR** desliga os avisos daquele número (conta: `avisos_whatsapp = false`; contato sem conta:
  `avisar_whatsapp = false` em todos os contatos com aquele telefone) e confirma; **VOLTAR** religa.

### Fila de mensagens (não atrapalha o empréstimo)
- Tabela `mensagem_whatsapp` (fora do RLS; só o backend lê): `id, telefone, texto, direcao ('saida'|'entrada'), evento,
  situacao ('Pendente'|'Enviada'|'Falhou'), tentativas, erro, criada_em, enviada_em`.
- Os eventos **inserem** na fila dentro da mesma transação da ação (se a ação falha, nada é enfileirado). Com
  `WHATSAPP_MODO=desligado`, não insere nada.
- Um envio em segundo plano (tarefa no `lifespan` do FastAPI, a cada poucos segundos) pega as pendentes e chama o
  transporte: `waha` → HTTP para o WAHA; `simulador` → marca como Enviada (a tela do simulador lê a tabela).
  Até 3 tentativas; depois `Falhou` com o erro. Erros do WAHA nunca chegam ao usuário da tela.

### Avisos (texto final em pt-BR; datas DD/MM/AAAA; sempre terminam com "Responda MENU para ver as opções.")
| Evento | Para | Conteúdo |
|---|---|---|
| Empréstimo registrado | quem pegou | "<dono> registrou no Empresta Aí que te emprestou <objeto>. Devolver até <data>." (+ link `/peguei-emprestado/<id>` se tem conta) |
| Empréstimo registrado | dono | "Empréstimo registrado: <objeto> com <contato>, até <data>." + link do empréstimo |
| Renovação | quem pegou | nova data limite |
| Devolução informada (por quem pegou) | dono | "<contato> informou que devolveu <objeto>. Confirme em <link>." |
| Devolução registrada/confirmada | quem pegou | "Devolução de <objeto> confirmada. Obrigado!" |
| Cancelamento | quem pegou | "O empréstimo de <objeto> foi cancelado por <dono>." |
| Pedido "Quero pegar" criado | dono | "<membro> quer pegar <objeto>." + link do objeto |
| Pedido aprovado / recusado | quem pediu | situação + link |
Não devolução não gera aviso (assunto delicado). O dono só recebe se a conta dele tem telefone e avisos ligados.

### Menu (webhook do WAHA e simulador usam o mesmo tratador)
- `POST /whatsapp/webhook`: confere o HMAC; ignora mensagens próprias (`fromMe`), de grupos e que não sejam texto;
  grava a entrada na fila (`direcao='entrada'`) e responde pela fila.
- **Quem recebe resposta (decisão do dono):** só **números cadastrados** (telefone de uma conta ou de um contato) e só
  quando a mensagem, sem espaços e sem diferenciar maiúsculas, for uma **palavra-chave**: `MENU`, `1`, `2`, `3`, `4`,
  `SAIR` ou `VOLTAR`. Qualquer outra mensagem, ou de número desconhecido, é **ignorada** (nem gravada como entrada) —
  assim o número pessoal do dono continua funcionando normalmente para as conversas dele. Vale igual no simulador.
- Contato **sem conta** (recebe avisos, mas não usa o sistema): responde a `SAIR`/`VOLTAR`; para `MENU` e `1`–`4`
  recebe "Para usar o menu, crie sua conta em <FRONTEND_URL>/criar-conta e informe este telefone em Minha conta."
- Conta — `MENU` mostra:
  ```
  Empresta Aí 👋 O que você quer fazer?
  1 - Quero emprestar
  2 - Quero pegar emprestado
  3 - Quero reservar
  4 - Quero devolver
  ```
  - `1`–`4` respondem direto (sem precisar mandar MENU antes):
  - **1:** quantos objetos dele estão disponíveis + link `/emprestimos` (Novo empréstimo fica lá) e `/objetos`.
  - **2:** quantos objetos disponíveis há nas comunidades dele + link `/comunidade`.
  - **3:** explica que a reserva é o pedido "Quero pegar" num objeto emprestado (depende do dono), lista os pedidos
    pendentes dele + link `/comunidade`.
  - **4:** lista o que ele pegou emprestado e está em aberto (objeto, dono, data limite) com link
    `/peguei-emprestado/<id>` de cada um; nada em aberto → diz isso.
  - Considera todas as comunidades/uso pessoal da conta, inclusive onde é convidado (só o que o papel dele permite ver).
  - Respeita o isolamento: nunca mostra dados que a própria conta não veria nas telas.

### Simulador
- Só com `WHATSAPP_MODO=simulador` (nos outros modos as rotas dão 404). `GET /simulador-whatsapp/conversas` (telefones
  com mensagens e os telefones cadastrados de contas/contatos) e `GET /simulador-whatsapp/conversas/{telefone}`;
  `POST /simulador-whatsapp/mensagens {telefone, texto}` → passa pelo mesmo tratador do webhook.
- Tela **`/simulador`** no frontend, fora do login (ferramenta de demonstração local): dois "celulares" lado a lado, cada
  um com seletor de telefone, balões de conversa no estilo WhatsApp (sem copiar marca/visual do WhatsApp), campo para
  responder e atualização periódica. Faixa clara: "Simulador — nenhuma mensagem real é enviada".
  Construtor decide: se a rota do simulador exige estar logado como plataforma (mais seguro) ou não.

### Testes
- pytest com `WHATSAPP_MODO=desligado` por padrão; testes específicos ligam `simulador`: fila por evento, textos,
  destinatário certo (conta ligada × contato), consentimento e SAIR/VOLTAR, normalização e 9º dígito, menu 1–4
  respeitando o isolamento, HMAC do webhook, rotas do simulador 404 fora do modo. Transporte WAHA testado com
  `httpx.MockTransport` (sem rede). Vitest para "Minha conta", toggle do contato e tela do simulador.

### Documentação
- Espec: novas HU (avisos; menu; Minha conta), RNs (consentimento, SAIR, telefone único, eventos, menu) e decisão(ões)
  D72+ com as escolhas acima; retirar "integração com WhatsApp" da lista de fora do escopo (manter "lembrete de
  vencimento" e ações pela conversa como fora). Copiar para `frontend/docs/espec.md`; atualizar os dois CLAUDE.md.

## Decisões do Claude após a revisão do construtor (para o dono conferir)

- **Links com a comunidade certa:** todo link das mensagens leva `?comunidade=<id>`; o frontend, ao abrir um caminho com
  esse parâmetro, troca para aquela comunidade (se a conta tiver acesso a ela) antes de carregar a tela. Sem sessão, a
  tela de entrar guarda o caminho pedido e volta para ele depois do login. (Trabalho novo em `Rotas`/`sessao`.)
- **SAIR é do telefone, não do contato:** o descadastro fica numa tabela própria por telefone (`whatsapp_descadastro`,
  fora do RLS). Enquanto existir, nada é enviado para aquele número, seja qual for a configuração de conta/contato; o
  modal do contato mostra "Este contato pediu para não receber avisos" e não deixa religar. Só **VOLTAR**, enviado pelo
  próprio número, remove o descadastro.
- **Número do próprio dono no WAHA:** quando o WAHA usa o número pessoal do dono, os avisos destinados a esse mesmo número
  não são enviados (ficam `Falhou` com "destino é o número conectado") e as mensagens `fromMe` são ignoradas. Na
  demonstração, o lado do dono aparece no simulador ou no sistema; o celular real mostra o lado de quem pegou emprestado.
- **Remetente `@lid`:** se o WAHA trouxer o remetente como `@lid`, o tratador tenta obter o número pela API do WAHA
  (o construtor confere a rota na versão usada); não conseguindo, trata como número desconhecido.

## Fica com o construtor
Nomes internos de módulos/funções, intervalo do envio em segundo plano, layout exato do simulador, formato da migração
(`schema.sql` idempotente como as anteriores) e como achar as comunidades da conta para o menu sob RLS (como já é feito
em `/auth/eu`).
