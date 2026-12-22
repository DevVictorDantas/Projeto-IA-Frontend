# Canal de WhatsApp — ajustes do desafio + tela "Sobre" (22/12/2026)

Pedido do dono: aplicar o que o comparativo com o PDF "Desafio: um canal de WhatsApp no Empresta Aí"
recomendou (itens 1 e 3 a 14), **sem chip de teste**: o WAHA continua no número pessoal do dono.
Além disso, um menu **"Sobre"** com o resumo do que o sistema faz e um guia.

Decisões do dono: consentimento do contato modelo (a); prompts num arquivo separado
(`backend/prompts-whatsapp.md`, o `prompts.md` continua intocado); lembrete 2 dias antes, janela
9h–20h, atraso a cada 3 dias até 3 avisos; escopo completo.

Regras gerais (valem para todos): SQL sem f-string nem `%` de formatação (test_sql_seguro);
`schema.sql` idempotente; pytest só com `DB_NAME=empresta_ai_ag<nome>` próprio (nunca
`empresta_ai_teste`, `empresta_ai` ou `empresta_ai_manual`); nunca commitar; textos em pt-BR;
**nenhum telefone em linha de log**; matar processo só por PID.

---

## Parte A — Lembretes automáticos (backend, agente "lembretes")

### Dados (`db/schema.sql`, bloco logo depois da tabela `whatsapp_descadastro`)

```sql
-- Lembretes já gerados: nunca repetir o mesmo (RN147). Fora do RLS, só ids.
CREATE TABLE IF NOT EXISTS aviso_prazo (
    emprestimo_id uuid NOT NULL,
    tipo          text NOT NULL,          -- 'prazo_proximo' | 'atraso'
    data_limite   date NOT NULL,          -- a data limite vigente quando foi gerado (renovar → novo lembrete)
    numero        integer NOT NULL,       -- prazo_proximo: 1; atraso: 1, 2 ou 3
    gerado_em     timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (emprestimo_id, tipo, data_limite, numero),
    CONSTRAINT aviso_prazo_tipo CHECK (tipo IN ('prazo_proximo', 'atraso'))
);
ALTER TABLE mensagem_whatsapp ADD COLUMN IF NOT EXISTS emprestimo_id uuid;   -- sem FK (fora do RLS)
ALTER TABLE mensagem_whatsapp ADD COLUMN IF NOT EXISTS papel text;           -- 'dono' | 'quem_pegou' | 'quem_pediu' | NULL (menu)
CREATE INDEX IF NOT EXISTS mensagem_whatsapp_emprestimo_idx ON mensagem_whatsapp (emprestimo_id, criada_em) WHERE emprestimo_id IS NOT NULL;
ALTER TABLE contato ALTER COLUMN avisar_whatsapp SET DEFAULT false;            -- RN152 (contatos antigos não mudam)
```

`tests/conftest.py`: acrescentar `DELETE FROM aviso_prazo` junto dos outros DELETE.

### `fila.enfileirar` (assinatura nova, compatível)

`enfileirar(cur, telefone, texto, evento, direcao="saida", emprestimo_id=None, papel=None)` grava as
duas colunas novas. Todos os avisos de `avisos.py` ligados a empréstimo passam `emprestimo_id` e
`papel` ("dono" / "quem_pegou"); `pedido_respondido` aprovado com empréstimo passa o
`emprestimo_id` e `papel="quem_pegou"`; pedido sem empréstimo: `papel="quem_pediu"`/"dono", sem id.

### Rotina `app/whatsapp/lembretes.py`

- `gerar_lembretes(conexao, agora: datetime) -> int` — devolve quantas mensagens enfileirou.
  `agora` com fuso; usa `hoje_brasilia(agora)` e a hora de Brasília. Nunca lê o relógio.
- Modo `desligado` → 0 sem consultar nada.
- **Janela (RN147):** só gera se a hora de Brasília está entre **09:00 e 19:59**. Fora dela, 0.
  Se a API estava desligada às 9h, a primeira passada depois das 9h gera (é idempotente).
- Percorre as comunidades (definindo `app.comunidade_id` como `fila._na_comunidade`), e em cada
  uma os empréstimos **em aberto** (sem `encerramento`, sem `cancelado_em`). Datas não úteis do dono:
  `servicos.confs_das_contas`.
- **Prazo próximo (RN145):** gera se `prazo_proximo(emp, hoje, conf)` é verdadeiro, `data_emprestimo < hoje`
  (quem registrou hoje já recebeu a data no aviso do registro) e não existe `aviso_prazo`
  (emprestimo, 'prazo_proximo', data_limite, 1).
- **Atraso (RN146):** se a situação é Atrasado, `d = dias_atraso_aberto(...)` (≥ 1),
  `n = min(3, 1 + (d - 1) // 3)` (dia 1 → 1, dia 4 → 2, dia 7+ → 3). Gera o aviso `n` se não existe
  nenhum `aviso_prazo` (emprestimo, 'atraso', data_limite, numero ≥ n). No máximo **3** por
  empréstimo e data limite; para sozinho quando o empréstimo é encerrado ou cancelado.
- Cada lembrete gerado: INSERT em `aviso_prazo` (ON CONFLICT DO NOTHING; se não inseriu, não
  enfileira — duas execuções ao mesmo tempo não duplicam) e enfileira na **mesma transação**,
  uma transação por empréstimo.
- Destinatários: os mesmos de hoje (`_quem_pegou` e `_dono` de `avisos.py`, com consentimento e
  SAIR). Reaproveitar `SQL_EMPRESTIMO`.
- Textos (sempre com o `RODAPE` "Responda MENU para ver as opções."):
  - prazo próximo, quem pegou: `Lembrete: {objeto}, que {dono} te emprestou, {texto_painel} ({DD/MM/AAAA}).`
    + `Veja: <link /peguei-emprestado/{id}>` se o contato é ligado a uma conta.
  - prazo próximo, dono: `Lembrete: o empréstimo de {objeto} para {contato} {texto_painel} ({DD/MM/AAAA}).`
    + `Veja: <link /emprestimos/{id}>`.
  - atraso, quem pegou: `{objeto}, que {dono} te emprestou, está atrasado há {N dias}. Combine a devolução com {dono}.` (+ link se ligado)
  - atraso, dono: `{objeto} com {contato} está atrasado há {N dias}.` + `Veja: <link /emprestimos/{id}>`.
  - `texto_painel` da RN46 ("vence em 2 dias", "vence amanhã", "vence hoje" ou o texto da tolerância);
    `N dias` com `dias()` ("1 dia", "4 dias").
  - eventos: `lembrete_prazo` e `lembrete_atraso`.
- `ciclo_de_lembretes(intervalo=600.0)` assíncrono, como `ciclo_de_envio`; ligado no lifespan de
  `app/main.py` só quando o modo não é desligado; erro vai para o log e o laço continua.

### Rota nova `GET /emprestimos/{id}/avisos-whatsapp`

Mesma permissão e mesmo `conta` (admin na conta escolhida) do detalhe do empréstimo
(`emprestimos.consultar`); empréstimo de outra conta/comunidade → 404 "Empréstimo não encontrado".
Resposta: `{"itens": [{id, evento, papel, texto, situacao, criada_em, enviada_em, erro}]}`, só
`direcao='saida'` com aquele `emprestimo_id`, mais novas primeiro, até 50. **Sem telefone.**

### Consentimento do contato (RN152)

`POST /contatos` sem `avisar_whatsapp` → **false** (hoje é true). O contato criado na aprovação
do pedido nasce com false (ele é ligado; os avisos vão para a conta). Editar continua igual.

### Testes (novo `tests/test_whatsapp_lembretes.py` + ajustes)

Dispara (prazo próximo 2 dias antes, às 9h); não dispara (às 8h59, às 20h, registrado hoje, já
gerado, encerrado, cancelado, modo desligado, contato sem consentimento, SAIR); renovação gera
novo lembrete; atraso dia 1/4/7 e não passa de 3; recuperação (API fora no dia 1, roda no dia 2 →
aviso 1 só uma vez); tolerância/vencimento efetivo respeitado; duas execuções seguidas não
duplicam; falha de envio não afeta (a mensagem só vai para a fila). Rota de avisos do empréstimo
(dono vê, outra conta 404, sem telefone na resposta). Default do contato false.

---

## Parte B — Travas de envio, canal e dados (backend, agente "travas")

### Dados (`db/schema.sql`, bloco no **fim do arquivo**)

```sql
ALTER TABLE mensagem_whatsapp ADD COLUMN IF NOT EXISTS proxima_tentativa_em timestamptz NOT NULL DEFAULT now();
-- Situação do canal (uma linha só, id = 1)
CREATE TABLE IF NOT EXISTS whatsapp_canal (
    id           integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    situacao     text NOT NULL DEFAULT 'desconhecida',  -- status do WAHA: WORKING, STOPPED, FAILED, SCAN_QR_CODE, STARTING...
    pausado_ate  timestamptz,                           -- bloqueio do WhatsApp (463/475): não envia até lá
    atualizado_em timestamptz NOT NULL DEFAULT now()
);
-- Mensagens recebidas já tratadas (o WAHA pode reenviar o webhook): RN153
CREATE TABLE IF NOT EXISTS whatsapp_entrada_vista (
    id text PRIMARY KEY,
    em timestamptz NOT NULL DEFAULT now()
);
```

`tests/conftest.py`: acrescentar `DELETE FROM whatsapp_canal` e `DELETE FROM whatsapp_entrada_vista`.

### Envio (`envio.py`, `transporte.py`) — RN138 revista e RN148

- **Uma mensagem por vez**, ordem de criação, só as com `proxima_tentativa_em <= now()`.
- **Intervalo mínimo** de 5 s entre dois envios reais (modo waha); no simulador não espera.
- **Digitando:** no waha, antes do `sendText`: `POST /api/startTyping {session, chatId}`, pausa
  aleatória de 1 a 3 s, `POST /api/stopTyping`. Falha nessas chamadas não impede o envio.
  (Pausas injetáveis para os testes não dormirem de verdade.)
- **Limite por número:** no máximo 10 mensagens Enviadas para o mesmo número (qualquer forma) na
  última hora; passou → a mensagem fica Pendente com `proxima_tentativa_em = now() + 10 min`,
  sem gastar tentativa.
- **Lista de destinos permitidos** `WHATSAPP_DESTINOS_PERMITIDOS` (números separados por vírgula,
  comparados com e sem o 9º dígito; `*` libera todos). No modo **waha**, vazia ou ausente = nenhum
  destino liberado. Destino fora da lista → Falhou na hora, erro `destino fora da lista de permitidos`.
  No simulador não se aplica (nada sai da máquina).
- **Esperas entre tentativas:** falha temporária → `proxima_tentativa_em = now() + 30 s` (após a 1ª)
  e `+ 2 min` (após a 2ª); a 3ª falha → Falhou. Definitivas continuam Falhou na hora.
- **Bloqueio do WhatsApp:** resposta do WAHA 429, ou corpo com "463" ou "475" → `whatsapp_canal.pausado_ate = now() + 30 min`,
  a mensagem volta a Pendente **sem gastar tentativa**, nada mais sai até lá.
- **Sessão caída:** antes de enviar (quando há pendentes), o transporte waha consulta
  `GET /api/sessions/{sessao}` → `status`; grava em `whatsapp_canal.situacao`. Diferente de
  `WORKING` → não envia nada nem gasta tentativa (a fila espera o canal voltar).
- **Retenção (RN151):** uma vez por hora, o ciclo de envio apaga `mensagem_whatsapp` com mais de
  **90 dias** (menos as Pendentes), `whatsapp_entrada_vista` com mais de 7 dias e `aviso_prazo`
  com mais de 90 dias.
- **Logs:** nenhuma linha de log com telefone, chatId ou URL com `phone=`. Erros gravados continuam
  genéricos ("WAHA respondeu 500", "WAHA indisponível: ConnectTimeout"...). Teste com `caplog`.

### Webhook (`app/rotas/whatsapp.py`)

- Evento `session.status` (`payload.status`) → atualiza `whatsapp_canal.situacao`; 200 `{respostas: 0}`.
- Evento `message`: se `payload.id` já está em `whatsapp_entrada_vista` → ignora (200,
  `{respostas: 0}`); senão grava o id e segue (RN153).

### Rotas novas

- `GET /whatsapp/situacao` (qualquer conta logada) →
  `{"modo": "desligado"|"simulador"|"waha", "canal": "desligado"|"ok"|"fora"|"pausado", "desde": iso|null}`.
  desligado → canal desligado; simulador → ok; waha: `pausado_ate` no futuro → pausado (desde =
  atualizado_em); situacao `WORKING` → ok; `desconhecida` → ok (ainda não consultou); outra → fora.
- `GET /auth/eu/avisos-whatsapp` (a própria conta) → `{"itens": [{id, evento, texto, situacao, criada_em, enviada_em, erro}]}`:
  mensagens de **saída** para o telefone da conta (qualquer forma), mais novas primeiro, até 20.
  Conta sem telefone → `itens: []`.

### Infra

- `docker-compose.waha.yml`: porta `"127.0.0.1:3000:3000"`; `WHATSAPP_HOOK_EVENTS: message,session.status`.
- `.env.example`: `WHATSAPP_DESTINOS_PERMITIDOS=` com comentário (lista obrigatória no modo waha; `*` libera todos).
- **Não editar `backend/.env`** (o dono preenche).

### Testes (novo `tests/test_whatsapp_travas.py` + ajustes em envio/transporte/webhook)

Lista de permitidos (fora → Falhou; com 9º dígito; `*`; vazia no waha bloqueia; simulador ignora);
intervalo e digitando (ordem das chamadas no MockTransport); limite por hora; esperas 30 s/2 min/Falhou;
429/463/475 pausam sem gastar tentativa; sessão não WORKING segura a fila; webhook session.status
e id repetido; retenção; situação do canal; avisos da conta; nenhum telefone no log.

---

## Parte C — Telas (frontend, agente "telas")

### Menu "Sobre" e tela `/sobre`

- Item **"Sobre"** no menu lateral para toda conta logada, no fim da lista principal (depois de
  "Minhas comunidades", antes do grupo Administração). Rota `sobre` dentro da `Casca`, **sem**
  `ComComunidade` (funciona sem comunidade). Ícone de informação (criar em `Icone.tsx` se não houver).
- Conteúdo estático, em cartões, títulos curtos, desktop-first até 360px:
  1. **O que é o Empresta Aí** — 2–3 frases: controla o que você empresta e o que pega emprestado,
     em comunidades (pessoal, família, amigos, condomínio).
  2. **O que dá para fazer** — por perfil: *Dono de objetos* (Meus objetos, Contatos, Empréstimos,
     renovar, devolução, não devolução, cancelar, painel "Vencem em breve" e atrasados, datas não
     úteis); *Quem pega emprestado* (Peguei emprestado, informar devolução, "Quero pegar" na
     vitrine "Objetos da comunidade", Meus pedidos); *Administrador da comunidade* (Membros,
     Permissões, trabalhar na conta de um membro); *Administrador da plataforma* (Comunidades, Contas).
     Cada item com link para a tela quando a conta tem acesso (senão só o texto).
  3. **Guia rápido** — passos numerados: criar/entrar numa comunidade → cadastrar um objeto →
     cadastrar um contato (ou convidar) → registrar o empréstimo → acompanhar no Início →
     registrar a devolução; e o caminho de quem pede: ver a vitrine → "Quero pegar" → o dono aprova e o empréstimo já começa.
  4. **Situações do empréstimo** — reusar `LegendaSituacoes`.
  5. **Avisos pelo WhatsApp** — o que chega (registro, renovação, devolução, pedidos, **lembrete 2
     dias antes do prazo e aviso de atraso**, das 9h às 20h), como ligar (Minha conta), palavras
     MENU / SAIR / VOLTAR, e que contatos só recebem se concordaram.
  6. **Sobre o projeto** — projeto acadêmico de Victor de Sá Dantas; versão da espec.
- Testes: aparece no menu; abre sem comunidade; links só quando há acesso.

### Minha conta

- Na seção "Avisos pelo WhatsApp":
  - `GET /whatsapp/situacao`: canal `fora` → nota "Os avisos pelo WhatsApp estão fora do ar no
    momento. As mensagens ficam guardadas e saem quando o canal voltar."; `pausado` → "Os envios
    pelo WhatsApp estão pausados por alguns minutos para evitar bloqueio."; `desligado` → "Os avisos
    pelo WhatsApp não estão ligados neste servidor."; `ok` → nada.
  - Texto de ajuda passa a citar os lembretes ("…e um lembrete 2 dias antes do prazo e se atrasar").
  - **"Últimos avisos para o seu número"** (`GET /auth/eu/avisos-whatsapp`): lista com data/hora,
    texto (primeira linha), etiqueta Enviada / Aguardando (Pendente) / Não entregue (Falhou, com o
    erro em `title` e `.sr`). Vazia → "Nenhum aviso ainda."

### Detalhe do empréstimo (`/emprestimos/:id`)

- Cartão **"Avisos pelo WhatsApp"** (só se a lista vier não vazia), com `comConta`:
  `GET /emprestimos/{id}/avisos-whatsapp`; cada item: data/hora, para ("Você" se papel dono,
  "Quem pegou" se quem_pegou), primeira linha do texto, etiqueta como acima. Sem telefone.

### Contato

- Caixa renomeada **"A pessoa concordou em receber avisos pelo WhatsApp"**, **desmarcada** no novo
  contato; ajuda: "Pergunte antes de marcar. Ela pode parar quando quiser respondendo SAIR." (o
  texto de "usa o sistema" e o de descadastrado continuam). Ajustar os testes.

### Contrato

Atualizar `frontend/CLAUDE.md` (rotas novas, consentimento, tela Sobre). `npm test`, `npm run lint`,
`npm run build` limpos. Use `apiFalsa`/`montarLogado` nos testes.

---

## Parte D — Documentação (agente "docs")

- `backend/espec.md` (e cópia idêntica em `frontend/docs/espec.md`, conferir com `cmp`):
  - Nota de revisão no cabeçalho "canal de WhatsApp — desafio (22/12/2026)". Contagens: RN01–RN153,
    HU01–HU43, D01–D91.
  - **RN138 revista:** uma por vez, esperas 30 s / 2 min, 3 tentativas, canal fora/pausado espera.
  - Linha 407 ("Não geram aviso: … qualquer lembrete de prazo ou de atraso"): tirar o lembrete; a
    seção 2.2 (fora do escopo) idem.
  - RN145 Lembrete de prazo próximo; RN146 Aviso de atraso (dias 1, 4 e 7, no máximo 3, para ao
    encerrar); RN147 Janela 9h–20h de Brasília e nunca repetir (idempotência); RN148 Travas de envio
    (lista de permitidos, uma por vez, 5 s, digitando 1–3 s, 10 por número por hora, pausa de 30
    min no bloqueio); RN149 Canal fora do ar (fila espera; nota em Minha conta); RN150 Avisos
    visíveis (Minha conta: últimos 20 para o seu número; detalhe do empréstimo: avisos dele, sem
    telefone); RN151 Retenção (90 dias; finalidade: mostrar os avisos e evitar repetição); RN152
    Consentimento do contato (caixa desmarcada, rótulo "A pessoa concordou…", contatos antigos
    mantêm a marcação); RN153 Webhook sem repetição (id da mensagem).
  - HU42 "Receber lembrete de prazo e de atraso pelo WhatsApp" (cenários Dado/Quando/Então dos
    casos da Parte A); HU43 "Conhecer o sistema pela tela Sobre".
  - Modelo de dados: `aviso_prazo`, colunas novas de `mensagem_whatsapp`, `whatsapp_canal`,
    `whatsapp_entrada_vista`, default de `contato.avisar_whatsapp`.
  - Casos de borda: API fora às 9h; renovação na janela; canal caído; bloqueio 463; destino fora da
    lista; webhook repetido; dono no número conectado não recebe os próprios lembretes.
  - Decisões: **D73 e D75 revistas** (sem chip de teste por decisão do dono; risco aceito do número
    pessoal, mitigado pela lista de permitidos, pelo ritmo e por só números cadastrados; o dono vê os
    próprios lembretes no painel e em Minha conta, não no WhatsApp); **D74 reforçada** (sem MCP: as
    travas ficam no nosso `Transporte`/fila, testáveis sem rede, e o agente MCP não acrescentaria
    nada a avisos que são regras fixas); **D78 revista** (consentimento); D86 rotina dentro da API
    (laço no lifespan, a cada 10 min) em vez de cron externo; D87 números do lembrete (2 dias, 9h–20h,
    atraso 1/4/7); D88 o que o dono vê (situação do canal + últimos avisos), D89 retenção 90 dias,
    D90 sem escolha de avisos por tipo (um interruptor só, SAIR para tudo), D91 tela "Sobre".
  - Questões em aberto: responder as da seção 8 do desafio que estavam abertas.
  - Resumo para avaliação: atualizar a linha do WhatsApp.
- `backend/README.md`: seção "WhatsApp (opcional)": modos, dependências (Docker, WAHA), variáveis,
  roteiro de demonstração (simulador e WAHA: registrar empréstimo → aviso; lembrete — como forçar
  rodando `gerar_lembretes` com uma data; MENU/SAIR/VOLTAR; derrubar o WAHA e ver a fila esperar),
  aviso do número pessoal e da lista de permitidos; link para `TESTE-WHATSAPP.md`.
- `backend/TESTE-WHATSAPP.md`: novos passos (lembretes, lista de permitidos, canal fora, avisos em
  Minha conta e no empréstimo).
- `backend/prompts-whatsapp.md` (novo; o `prompts.md` não muda): os pedidos do dono desta fase do
  canal, em ordem, com data, como estão na conversa (os textos que o construtor passa).
