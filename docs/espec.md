# Empresta Aí — Especificação do MVP (v1.0)

Aluno: Victor de Sá Dantas | Data: 10/11/2026

Revisão de 22/12/2026 (canal de WhatsApp — desafio): **Lembretes de prazo e de atraso, travas de envio e o que o dono vê.** Para responder às perguntas do desafio "Um canal de WhatsApp no Empresta Aí", o sistema passa a mandar sozinho, pelo WhatsApp, um lembrete 2 dias antes da data limite e avisos de atraso no 1º, no 4º e no 7º dia (no máximo 3), só das 9h às 20h de Brasília e nunca repetidos (RN145–RN147). O envio ganha travas contra bloqueio: lista de destinos permitidos, uma mensagem por vez com intervalo e "digitando...", limite por número e pausa quando o WhatsApp bloqueia, só no WhatsApp real (RN148); com o WAHA fora do ar ou a sessão caída, a fila espera, sem gastar tentativa, em vez de perder avisos (RN138 revista, RN149); nenhum log mostra telefone. "Minha conta" mostra a situação do canal e os últimos avisos para o número da conta, e o detalhe do empréstimo mostra os avisos dele (RN150). As mensagens são apagadas após 90 dias (RN151), o contato novo nasce sem consentimento, com a caixa "A pessoa concordou em receber avisos pelo WhatsApp" (RN152), e a mesma mensagem recebida não é tratada duas vezes (RN153). Nova tela "Sobre", com o resumo do sistema e um guia (HU43, D91). Não haverá chip de testes: o WAHA continua no número pessoal do dono, com risco aceito e mitigado (D73 e D75 revistas). Novas HU42 e HU43 e decisões D86–D91; revisa a seção 2, o glossário, a matriz de papéis, as RN129, RN132, RN133, RN135, RN138 e RN139, a HU36, os estados, o modelo de dados, os casos de borda, a seção 10, as decisões D73, D74, D75 e D78 e a seção 12 (respostas às perguntas do desafio). Os prompts desta fase estão em [prompts-whatsapp.md](prompts-whatsapp.md).

Revisão de 22/12/2026 (facilidade de uso): **Aprovar o pedido já empresta, e a tela explica mais.** Ao aprovar um pedido "Quero pegar", o dono confirma o prazo (já preenchido com os dias pedidos) e o empréstimo é registrado na hora, começando hoje; se quem pediu ainda não for contato dele, o contato é criado já ligado à conta da pessoa, sem código de convite. Objeto emprestado ou extraviado não pode ter pedido aprovado (RN116, RN117, RN144, D84, que substitui a D63). A lista de empréstimos ganha uma legenda das situações, o Início do membro ganha a etapa "Veja o que a comunidade empresta", o convidado ganha o cartão "Como funciona" e as telas de administração ganham uma frase de ajuda, sem regra nova (D85). Revisa a RN134, a HU33, a HU39, o modelo do pedido, a matriz de papéis e os casos de borda.

Revisão de 22/12/2026 (pedido com dias): **O "Quero pegar" diz por quantos dias.** Ao pedir um objeto na vitrine, o membro informa por quantos dias quer usar (obrigatório, de 1 a 365) e pode deixar um recado para o dono (até 200 caracteres). O dono vê os dois nos pedidos e no aviso do WhatsApp. O pedido continua sem reservar o objeto nem criar empréstimo (RN112, RN116, RN134, HU32, D83).

Revisão de 21/12/2026 (dados pessoais): **Nome completo, apelido e CPF na conta.** A conta ganha nome completo (obrigatório ao criar a conta), apelido e CPF (opcionais), editados em "Minha conta". Quando o contato está ligado a uma conta com nome completo, o dono passa a ver o apelido e o nome completo que a pessoa escolheu, sem perder o nome que ele digitou; e-mail, telefone e CPF da conta nunca aparecem para outra pessoa. O CPF ainda não liga contato a conta (HU41, RN141–RN143, D81, D82). Revisa a seção 2.2, as RN77 e RN126, a matriz de papéis e os casos de borda.

Revisão de 21/12/2026 (senha): **A própria conta troca a senha.** Em "Minha conta", qualquer conta troca a própria senha informando a senha atual; as outras sessões da conta acabam e a de quem trocou continua (HU40, RN140, D80). A recuperação de senha por e-mail continua na v1.1. Revisa a matriz de papéis e os casos de borda.

Revisão de 21/12/2026 (WhatsApp, contato sem conta): **Quem não tem conta acompanha pelo menu.** O número que é só contato, ao mandar MENU ou 1 a 4, recebe a lista do que pegou emprestado e está em aberto, agrupada por comunidade, junto com o convite para criar a conta; sem nada em aberto, recebe só o convite (RN136, D79). Revisa a matriz de papéis, a RN136, os cenários do menu e os casos de borda.

Revisão de 18/12/2026 (WhatsApp): **Avisos e menu pelo WhatsApp.** O sistema avisa pelo WhatsApp quem pegou emprestado e o dono quando um empréstimo ou um pedido muda, e responde a um menu por palavras-chave com informação e links para as telas (as ações continuam nas telas). Só para números cadastrados e com consentimento; tudo funciona num simulador local, sem número de verdade, e pode ser ligado a um número real pelo WAHA (RN129–RN139, HU36–HU39, D72–D78). Revisa a seção 2 (o WhatsApp sai do fora do escopo, menos o lembrete de vencimento e as ações pela conversa), o glossário, a matriz de papéis (contato sem conta), o modelo de dados (telefone e avisos na conta, opção no contato, fila, descadastro e telefones dos contatos), os casos de borda e a seção 10.

Revisão de 02/12/2026 (intuitividade): **Nomes do menu, primeiros passos e ajuda.** Só a interface muda, sem nenhuma regra nova: os itens do menu passam a se chamar "Meus objetos", "Explorar comunidade" e "Emprestei" (os endereços continuam os mesmos), o Início ganha o cartão "Primeiros passos", o detalhe do empréstimo sugere o convite, o Criar conta abre no uso pessoal e as janelas de encerramento ganham uma frase de ajuda (D71).

Revisão de 02/12/2026 (uso pessoal e convidado): **Uso pessoal e acesso de convidado.** O dono pode usar o sistema só para os empréstimos que ele faz, sem entrar em nenhuma comunidade (uso pessoal), e quem pegou emprestado acessa o sistema, sem comunidade nem aprovação, só para ver e informar a devolução (convidado). A criação de conta passa a ter três modos (RN119–RN128, HU34–HU35, D66–D70). Revisa as RN63, RN77, RN84, RN96, RN99, RN100, RN102, RN103, RN104, RN105 e RN107, a D60, as HU21 e HU29, a seção 2, o glossário, a matriz de papéis, o modelo de dados e os casos de borda.

Revisão de 02/12/2026: **Objetos da comunidade, pedidos "Quero pegar" e cancelamento de empréstimo** (parte 2 do marketplace). Os membros veem o acervo da comunidade e pedem para pegar um objeto, e o dono cancela, em vez de excluir, o empréstimo registrado por engano (RN109–RN118, HU31–HU33, D62–D65). Revisa as RN03, RN60, RN61, RN62, RN68 e RN93, a HU17 e as seções 2.2 e 2.3.

Revisão de 01/12/2026: **Comunidades** (parte 1 do marketplace). A espec passa a ter comunidades, participação com aprovação, papéis e isolamento entre comunidades (RN96–RN108, HU27–HU30, D48–D60), e revisa as RN03, RN63–RN67, RN72, RN77, RN94 (removida) e as HU18–HU21 e HU26 (removida). Vale o que está nestas regras; onde um texto mais antigo ainda fala em perfil Dono ou Contato, leia "membro" (RN63).

## Resumo para avaliação

**O que é:** especificação, sem código, do MVP do Empresta Aí, um sistema web para o dono controlar os objetos que empresta e para quem pegou emprestado acompanhar o que está com ele. Tem 43 histórias de usuário (HU01–HU43), 153 regras de negócio (RN01–RN153, a RN94 foi removida), 91 decisões (D01–D91) e nenhuma questão em aberto (as perguntas do desafio do WhatsApp estão respondidas na seção 12). Os prompts da especificação estão em [prompts.md](prompts.md) (Prompts 01–14), e os da fase do canal de WhatsApp em [prompts-whatsapp.md](prompts-whatsapp.md).

**Como foi construída:** as funcionalidades vieram dos Prompts 02 a 04. Depois vieram os dois feedbacks (Prompts 05 e 07), o corte para MVP (Prompt 08) e os ajustes finais do dono (Prompts 09 a 12).

**Primeiro feedback (pontos a corrigir):**

| Ponto | Como ficou |
| --- | --- |
| 1. RN19 dependia da reserva, que não estava especificada | A reserva chegou a ser especificada (Prompt 05), mas saiu do MVP e foi para a v2.0, junto com a renovação condicionada a ela (D29, seção 2.3) |
| 2. D15 contradizia a RN48 (alerta às 20:00 sem notificação) | A notificação foi para a v1.1; no MVP, avisos e atrasos ficam no painel da tela inicial (RN44–RN49, D14). Plataforma definida: web, uso principal no PC (D26) |
| 3. LGPD incompleta nos textos livres | Ao excluir o contato, observação, justificativa e motivo são apagados (RN55, D15) |
| 4. Empréstimo retroativo sobreposto | A data do empréstimo não pode ser anterior à última devolução do objeto (RN16, D24) |
| 5. 23:59 x 23:59:59 e "hoje" sem fuso | Tudo em 23:59, atraso a partir das 00:00 (RN24); "hoje" no horário de Brasília (RN22) |

**Segundo feedback (sugestão de MVP):** adotados o corte de imagem, reserva e notificação (D14, D28, D29; a imagem do objeto voltou depois ao MVP por decisão do dono, D43), o painel na tela inicial, o login (HU01, RN01–RN04, D27), os feriados calculados automaticamente (RN25), o objeto "Extraviado" definitivo (D30), o requisito de testabilidade (seção 10) e o roadmap (seção 2.3). Pontos em que o dono decidiu diferente:

- Uso principal no computador, em vez de web responsiva (D26).
- Textos livres apagados na exclusão do contato, em vez de só avisar (D15).
- Carnaval, Quarta-feira de Cinzas e Corpus Christi são sugestões que o dono mantém, exclui, inclui ou edita na lista de datas não úteis da conta (RN57–RN59, RN78, D20, D31, D42).

**Decisões finais do dono:**

- Só o empréstimo atrasado não pode ser renovado (RN29, D08).
- O dono pode cancelar qualquer empréstimo registrado por engano: ele continua no histórico do objeto, marcado como cancelado, e deixa de contar para tudo (RN60–RN62, RN118, HU17, D32, D62).
- A lista de objetos mostra com quem cada objeto está (RN10, D33).
- Perfis de acesso (revistos pelas comunidades, abaixo): o administrador cadastra contas, define o que o perfil Dono pode fazer e pode ver e alterar os dados de qualquer conta (RN63–RN73, HU18–HU20, D34–D38, D45). Hoje os papéis são Administrador da plataforma, Administrador da comunidade e Membro (RN98, D53, D54).
- O visitante pode criar a própria conta, escolhendo a comunidade, e entra depois que o administrador dela aprova o cadastro (RN77, RN100, D41, D51; a escolha "Sou dono"/"Peguei emprestado" da D45 saiu, D53).
- Entrada com e-mail ou nome de usuário, e sessão que termina após 60 minutos sem uso (RN74–RN76, D39, D40).
- Foto opcional do objeto, para mostrar o estado dele, e cartões dos empréstimos em aberto na tela inicial (RN79, RN80, D43).
- Quem pegou emprestado também usa o sistema: o dono gera um código de convite no contato, a pessoa liga a conta dela a esse contato e vê, na área "Peguei emprestado", o que está com ela e o histórico, com os prazos do calendário do dono. Ela informa a devolução com uma foto obrigatória, e o dono confirma ou recusa (RN81–RN94, HU21–HU26, D44–D46).
- Observação do objeto, para detalhes técnicos (RN95), e datas não úteis em período, para feriados e recessos de vários dias (RN78, D47).
- Comunidades: o produto passa a ser contratado por grupos de pessoas (condomínio, empresa, escola). Um banco só, com a comunidade gravada em cada registro; uma conta pode participar de várias comunidades, com aprovação do administrador de cada uma; nenhuma comunidade vê nem altera dados de outra, garantido no código e pelo Row-Level Security do PostgreSQL; a plataforma (equipe de TI) cria as comunidades e indica os administradores (RN96–RN108, HU27–HU30, D48–D60).
- Objetos da comunidade e pedidos: os membros veem os objetos de todos os membros aprovados da comunidade, com a data de volta dos emprestados e sem o nome de quem pegou, e pedem para pegar um objeto; o dono aprova ou recusa (desde 22/12/2026, aprovar já registra o empréstimo, RN117, RN144, D84) (RN109–RN118, HU31–HU33, D63–D65).
- Uso pessoal e convidado: o dono pode usar o sistema só para os empréstimos que faz, sem entrar em nenhuma comunidade, e quem pegou emprestado acessa só a área "Peguei emprestado" sem pertencer à comunidade do dono. Por baixo, o uso pessoal continua sendo uma comunidade de uma conta só, para manter o isolamento (RN119–RN128, HU34, HU35, D66–D70).
- Avisos, lembretes e menu pelo WhatsApp: quem pegou emprestado e o dono recebem uma mensagem quando um empréstimo é registrado, renovado, devolvido ou cancelado e quando um pedido "Quero pegar" é feito ou respondido, e o sistema manda sozinho um lembrete 2 dias antes da data limite e avisos de atraso no 1º, no 4º e no 7º dia, só das 9h às 20h de Brasília e sem repetir (RN145–RN147); o menu ("Quero emprestar", "Quero pegar emprestado", "Quero reservar", "Quero devolver") responde só a números cadastrados e só a palavras-chave, com informação e links para as telas. Sem IA nem MCP (D74); para testar e demonstrar, um simulador local mostra os dois lados da conversa, e o WAHA (API não oficial) liga um número real. Não há chip de testes: o WAHA usa o número pessoal do dono, com lista de destinos permitidos, ritmo de envio contra bloqueio e consentimento de quem recebe (RN148, RN152, D73). A fila não perde aviso com o canal fora do ar, "Minha conta" e o detalhe do empréstimo mostram o que foi enviado, e as mensagens são apagadas após 90 dias (RN149–RN151) (RN129–RN139, RN145–RN153, HU36–HU39, HU42, D72–D79, D86–D90).
- Tela "Sobre", no menu de toda conta, com o resumo do que o sistema faz, um guia rápido e a explicação dos avisos pelo WhatsApp (HU43, D91).

**Onde olhar primeiro:** o risco principal está na lógica de datas. Ela está nas RN22–RN28 e na RN59, nos exemplos de vencimento efetivo da seção 7 e nos casos de borda da seção 9. Todos os exemplos com datas foram conferidos por script contra o calendário de 2026.

## 1. Visão

Quem empresta CDs, video games, livros e outros objetos para amigos costuma perder o controle de quem está com o quê e de quando o item deveria voltar. O Empresta Aí é um sistema web pessoal, usado principalmente no computador e inspirado no Anota Aí, para o dono dos objetos registrar o seu acervo, os seus contatos e cada empréstimo feito, da saída até a devolução ou perda. Para cada empréstimo, o sistema mostra a data limite e os dias que faltam e considera fins de semana e feriados antes de marcar atraso.

Quem pegou emprestado também pode entrar no sistema, com uma conta própria ligada ao contato que o dono cadastrou, para ver o que está com ele, de quem é e até quando, e para informar a devolução.

Proposta de valor do MVP: ao abrir o sistema, o dono sabe onde está cada objeto, quem está atrasado e o que vence nos próximos dias. O que não serve a isso fica para as próximas versões (seção 2.3).

## 2. Escopo

### 2.1 Dentro do escopo do MVP

- Entrada com e-mail ou nome de usuário e senha, saída, e fim automático da sessão após 60 minutos sem uso.
- Comunidades fechadas: a plataforma cria comunidades e indica os administradores; a conta participa de uma ou mais comunidades, com papel Administrador ou Membro e aprovação do administrador da comunidade; cada comunidade só vê os próprios dados (RN96–RN108).
- Papéis: Administrador da plataforma (acesso a tudo e a todos), Administrador da comunidade e Membro (RN98). A plataforma cadastra contas, desativa e reativa contas e redefine senhas; o administrador da comunidade aprova cadastros, suspende membros, escolhe as permissões dos papéis na comunidade e pode ver e alterar os dados de qualquer membro dela. O visitante cria a própria conta em três modos: para controlar os próprios empréstimos, com um código de convite ou escolhendo a comunidade (RN77, RN126).
- Cadastro, consulta, edição e exclusão (CRUD) de objetos: nome, categoria, estado de conservação, observação opcional (RN95) e foto opcional (RN79). Objeto emprestado mostra com quem está e até quando.
- Cadastro, consulta, edição e exclusão de contatos (amigos para quem os objetos são emprestados).
- Uso pessoal: o dono usa o sistema só para os empréstimos que faz, sem entrar em nenhuma comunidade (RN119–RN122).
- Convidado: quem pegou emprestado acessa só a área "Peguei emprestado" da comunidade do dono, sem participação e sem aprovação (RN123–RN125, RN127).
- Convite do contato por código, para a pessoa ligar a conta dela ao contato, e desfazer a ligação (RN81–RN85).
- Área "Peguei emprestado", só de leitura, com os empréstimos em aberto e o histórico dos contatos ligados à conta, de um ou mais donos (RN86–RN88).
- Devolução informada por quem pegou emprestado, com foto obrigatória, que o dono confirma ou recusa; foto opcional da devolução registrada pelo dono (RN89–RN93).
- (Removido pelas comunidades) A passagem de "Contato" para "Dono" (RN94) deixou de existir: não há mais perfis Dono e Contato, e todo membro empresta e pega emprestado (RN63, D53).
- Registro de empréstimo: objeto, contato, data do empréstimo, prazo em dias e observação opcional, com a data limite exibida junto com os dias faltantes.
- Vencimento às 23:59 do horário de Brasília, com tolerância de fim de semana, feriado nacional e pontos facultativos escolhidos pelo dono antes de considerar atraso.
- Configuração, pelo dono, de quais pontos facultativos (Carnaval, Quarta-feira de Cinzas e Corpus Christi) contam como dias não úteis, a partir de uma sugestão do sistema, e cadastro de outras datas não úteis da conta, como feriados estaduais e municipais, de um dia ou em período (RN78).
- Renovação de empréstimo vigente.
- Bloqueio da renovação do empréstimo atrasado e de novos empréstimos para o contato que tem empréstimo atrasado; os outros empréstimos em dia desse contato continuam renováveis.
- Cancelamento, com confirmação, de empréstimo registrado por engano, em aberto ou encerrado: o registro continua no histórico do objeto, marcado como cancelado (RN60–RN62, RN118).
- Explorar comunidade: tela com o acervo de todos os membros aprovados, com filtros, a data de volta dos objetos emprestados e o pedido "Quero pegar", que o dono aprova ou recusa (RN109–RN118).
- Registro de devolução, com data e estado de conservação no retorno, inclusive devolução antecipada por necessidade do dono.
- Registro de perda ou não devolução, com a data em que o objeto deveria ter sido devolvido e o motivo.
- Lista de empréstimos com filtro por situação: vigente, atrasado e encerrado.
- Painel na tela inicial com os empréstimos que vencem em breve (até 2 dias antes da data limite) e os atrasados, e cartões dos empréstimos em aberto com a foto do objeto (RN80).
- Histórico de cada objeto: empréstimos, contatos, datas, tempo emprestado e atrasos.
- Avisos pelo WhatsApp a quem pegou emprestado e ao dono, com consentimento, e menu por palavras-chave que orienta com links para as telas; tela "Minha conta" com o telefone e a escolha dos avisos; simulador local de mensagens para testes e demonstração (RN129–RN139). Lembrete de prazo próximo e avisos de atraso pelo WhatsApp, gerados pelo sistema numa janela de horário e sem repetição; travas de envio; situação do canal e avisos enviados visíveis em "Minha conta" e no detalhe do empréstimo; retenção dos dados do canal (RN145–RN153).
- Tela "Sobre", com o resumo do que o sistema faz e um guia rápido (HU43).

### 2.2 Fora do escopo

- Para quem pegou emprestado: pedir renovação, conversar com o dono pelo sistema ou alterar qualquer dado além de informar a devolução (RN89). A ligação da conta ao contato é só por convite (RN81, D44), nunca pelo e-mail.
- Confirmação do e-mail das contas.
- Avisos por outros canais além do WhatsApp (e-mail, SMS, notificação do navegador). Pelo WhatsApp, só os avisos das ações (RN133) e os lembretes de prazo próximo e de atraso (RN145, RN146): resumo diário ou semanal, escolher os avisos por tipo (D90) e mostrar se a mensagem foi entregue ou lida no celular (D88) ficam fora.
- Fazer ações pela conversa do WhatsApp (registrar, reservar, renovar ou devolver), atendente com IA, botões ou listas clicáveis na conversa e responder a números não cadastrados ou a mensagens que não são palavra-chave: o menu só orienta, com links para as telas (RN135, RN136, D74, D77).
- Cobrança, multa ou qualquer transação financeira, inclusive por perda ou atraso.
- Limite máximo de prazo ou de quantidade de renovações.
- Empréstimo de um mesmo objeto para mais de uma pessoa ao mesmo tempo.
- Qualquer coisa entre comunidades (vitrine entre comunidades, reputação). Dentro da comunidade, o acervo é compartilhado só para consulta e pedido (RN109–RN118); o pedido não reserva o objeto; o empréstimo nasce quando o dono aprova o pedido (RN117, RN144).
- Mostrar a quem não é o dono o nome de quem está com o objeto ou qualquer dado do contato: a vitrine mostra só a data de volta (RN110, D64).
- Escolha do papel pelo visitante: quem cria a conta para entrar numa comunidade é sempre Membro, com participação pendente (RN77); no uso pessoal a conta é a única administradora (RN119) e o convidado nunca tem papel de comunidade (RN124). A própria comunidade se cadastrar sozinha (quem cria é a plataforma, RN96).
- O dono ver dados da conta de quem pegou emprestado além de saber que o contato "Usa o sistema" (RN82) e do nome completo e do apelido da conta (RN142): e-mail, telefone e CPF da conta nunca aparecem para outra pessoa.
- Ligar o contato à conta pelo CPF: o CPF fica guardado (RN143), e a ligação continua sendo pelo código de convite (RN81).
- Permissões diferentes para membros do mesmo papel e papéis além de Administrador e Membro.
- Outras pessoas no uso pessoal (membros, administradores, vitrine, pedidos) e o convidado usar qualquer área além de "Peguei emprestado" (RN121, RN124).
- A plataforma acessar o uso pessoal de outra conta (RN122).
- Exclusão de conta (a conta é desativada, e os dados ficam guardados).
- Aplicativo nativo para celular. No celular, o sistema pode ser aberto pelo navegador, mas sem layout próprio para tela pequena.

### 2.3 Próximas versões (fora do MVP)

- **v1.1:** outras fotos do objeto (a foto da devolução já está no MVP, RN89–RN93); notificação do navegador às 20:00 para empréstimos atrasados; recuperação de senha por e-mail; objeto extraviado que reaparece e volta a ficar disponível.
- **v2.0:** reserva de objeto para um contato, com a renovação condicionada à ausência de reserva no período (regra pedida no Prompt 02); feriados estaduais e municipais, se forem necessários.
- **Marketplace (partes seguintes das comunidades):** a vitrine dentro da comunidade e o pedido "Quero pegar" já estão no MVP (RN109–RN118). Continuam fora: a vitrine entre comunidades, a fila de reserva com bloqueio da renovação e a conversa entre membros sobre um objeto (os avisos, os lembretes de prazo e de atraso e o menu pelo WhatsApp já estão no MVP, RN129–RN139 e RN145–RN153; as ações pela conversa continuam fora); depois, aluguel pago (cobrança, planos e pagamento).

## 3. Glossário

- **Dono:** membro que é proprietário dos objetos que cadastrou. Todo membro é dono dos próprios objetos (RN63).
- **Comunidade:** grupo fechado de pessoas (condomínio, empresa, escola) que empresta e pega emprestado entre si. Tem dados próprios, que nenhuma outra comunidade vê (RN96, RN99). O uso pessoal é uma comunidade de uma conta só (RN119).
- **Participação:** vínculo de uma conta com uma comunidade, com papel e situação (RN97).
- **Situação da participação:** Pendente (aguardando o administrador da comunidade), Aprovada ou Suspensa (RN97).
- **Administrador da plataforma:** conta da equipe de TI que desenvolve e opera o sistema. Acesso a tudo e a todos: cria comunidades, indica administradores, cadastra contas (RN98).
- **Administrador da comunidade:** papel de uma conta numa comunidade. Administra tudo dentro dela (cadastros, membros, permissões, suporte na RN72) e não vê nada de fora (RN98).
- **Membro:** papel de uma conta numa comunidade: empresta e pega emprestado dentro dela (RN98).
- **Conta:** acesso ao sistema, identificado por e-mail ou nome de usuário e senha. Uma conta por pessoa, que pode participar de várias comunidades (RN97); em cada uma tem o próprio acervo.
- **Nome de usuário:** identificação curta e única da conta, aceita na entrada no lugar do e-mail (RN74, RN75).
- **Sessão:** período em que a pessoa fica conectada depois de entrar. Termina após 60 minutos sem nenhuma ação (RN76).
- **Papel:** tipo de acesso da conta numa comunidade: Administrador ou Membro (RN63, RN98). Substitui os antigos perfis Administrador, Dono e Contato. O acesso de convidado aparece na sessão como o papel "Convidado", mas não é uma participação (RN124).
- **Uso pessoal:** comunidade de uma conta só, criada para o dono que quer controlar os próprios empréstimos sem entrar em nenhuma comunidade. A conta é a administradora e a única participante. Na tela se chama "Uso pessoal", nunca "comunidade" (RN119–RN121).
- **Convidado:** conta ligada a um contato de uma comunidade, sem participação Aprovada nela. Acessa só a área "Peguei emprestado" dessa comunidade, sem aprovação do administrador (RN123–RN125).
- **Quem pegou emprestado:** membro com conta ligada a um contato de outro membro por convite (RN82). Usa a área "Peguei emprestado" (RN86), como qualquer membro, ou como convidado, se não for membro da comunidade do dono (RN123); o antigo perfil Contato não existe mais (RN63).
- **Permissão:** ação que um papel pode ou não fazer numa comunidade, escolhida por quem administra a comunidade em uma lista fixa (RN68).
- **Conta ativa / desativada:** conta desativada não consegue entrar no sistema (a plataforma desativa), mas os dados dela ficam guardados (RN66).
- **Objeto:** item do dono que pode ser emprestado (CD, video game, livro etc.).
- **Observação do objeto:** texto opcional com detalhes técnicos do objeto, como modelo, voltagem, acessórios e defeitos conhecidos (RN95).
- **Categoria:** classificação do objeto, escolhida de uma lista (ver RN07).
- **Estado de conservação:** condição física do objeto, escolhida de uma escala fixa (ver RN08).
- **Contato:** pessoa para quem o dono empresta objetos, cadastrada por ele. Pode usar o sistema com uma conta própria, ligada ao contato por convite (RN81, RN82); sem ligação, é só um registro do dono.
- **Convite:** código de 8 caracteres que o dono gera no contato e manda à pessoa, para ela ligar a conta dela a esse contato. Vale 7 dias e uma única vez (RN81).
- **Ligação:** vínculo entre um contato de um dono e a conta de quem pegou emprestado, feito pelo uso do convite. Com ela, a conta vê os empréstimos daquele contato (RN82, RN86).
- **Peguei emprestado:** área do sistema em que a conta vê os empréstimos dos contatos ligados a ela, de um ou mais donos (RN86).
- **Devolução informada:** aviso de quem pegou emprestado de que devolveu o objeto, com foto. Não encerra o empréstimo: o dono confirma ou recusa (RN89–RN92).
- **Empréstimo:** registro de que um objeto foi entregue a um contato em uma data, com um prazo de devolução.
- **Prazo:** quantidade de dias corridos que o contato tem para devolver o objeto, contados a partir da data do empréstimo.
- **Hoje:** a data atual no horário de Brasília (America/Sao_Paulo), qualquer que seja o fuso do computador (ver RN22).
- **Data limite:** último dia do prazo. É a data do empréstimo somada ao prazo, mais os dias de eventuais renovações. Vence às 23:59 do horário de Brasília.
- **Dias faltantes:** diferença em dias entre a data limite e hoje, exibida junto com a data limite.
- **Dia útil:** segunda a sexta-feira, exceto feriados nacionais, os pontos facultativos que o dono marcou como não úteis e as outras datas não úteis que ele cadastrou, inclusive os dias dos períodos (RN78).
- **Período (de datas não úteis):** data não útil cadastrada com data inicial e data final; todos os dias entre as duas, inclusive, deixam de ser úteis (RN78).
- **Ponto facultativo:** data que não é feriado nacional, mas em que muita gente não trabalha. No sistema são três: Carnaval (segunda e terça), Quarta-feira de Cinzas e Corpus Christi.
- **Vencimento efetivo:** momento a partir do qual o empréstimo passa a ser atrasado. É a data limite às 23:59 ou, quando a data limite ou o dia seguinte a ela não forem dias úteis, as 23:59 do primeiro dia útil posterior à data limite (ver RN26).
- **Tolerância:** período entre o fim da data limite e o vencimento efetivo, em que a devolução ainda não é atraso.
- **Empréstimo ativo:** empréstimo ainda não encerrado e não atrasado, incluindo o período de tolerância. No filtro da lista aparece com o rótulo "Vigente".
- **Atrasado:** empréstimo ainda não encerrado cujo vencimento efetivo já passou.
- **Em aberto:** empréstimo ativo ou atrasado, ou seja, ainda não encerrado.
- **Devolvido:** empréstimo encerrado porque o objeto voltou ao dono.
- **Devolução com atraso:** devolução registrada com data posterior ao vencimento efetivo.
- **Devolução solicitada pelo dono:** devolução antes da data limite porque o dono precisou do objeto, registrada com justificativa.
- **Não devolvido:** empréstimo encerrado porque o objeto foi perdido ou o contato não vai devolvê-lo.
- **Encerrado:** empréstimo devolvido ou não devolvido.
- **Extraviado:** status do objeto cujo último empréstimo foi encerrado como não devolvido. No MVP é definitivo.
- **Renovação:** extensão da data limite de um empréstimo ativo por mais N dias.
- **Painel:** área da tela inicial com duas seções, "Vencem em breve" e "Atrasados".
- **Prazo próximo:** situação de um empréstimo ativo a partir de 2 dias antes da data limite até o vencimento efetivo.
- **Aviso de prazo próximo:** item da seção "Vencem em breve" do painel.
- **Alerta de atraso:** item da seção "Atrasados" do painel.
- **Histórico do objeto:** lista de todos os empréstimos de um objeto, em aberto e encerrados.
- **Aviso pelo WhatsApp:** mensagem automática enviada a quem pegou emprestado, ao dono ou a quem pediu um objeto quando um empréstimo ou um pedido muda (RN133, RN134).
- **Menu do WhatsApp:** respostas do sistema às palavras-chave MENU, 1, 2, 3 e 4, com informação e links para as telas (RN135, RN136).
- **Descadastro (SAIR):** pedido do dono de um número para não receber mais nada pelo WhatsApp; vale para o telefone, até ele mandar VOLTAR (RN132).
- **Simulador de mensagens:** tela local que mostra as conversas do WhatsApp dos telefones cadastrados sem enviar nada de verdade, para testes e demonstração (RN139).
- **Lembrete pelo WhatsApp:** mensagem que o sistema gera sozinho, sem ação de ninguém: 2 dias antes da data limite (lembrete de prazo próximo) ou no 1º, no 4º e no 7º dia de atraso (aviso de atraso), das 9h às 20h de Brasília (RN145–RN147).
- **Canal do WhatsApp:** a ligação do sistema com o WhatsApp pelo WAHA; fica no ar, fora do ar (WAHA sem resposta ou sessão desconectada), pausado (bloqueio temporário do WhatsApp) ou desligado (RN148, RN149).

## 4. Atores e permissões

| Ator | Pode fazer | Não pode fazer |
| --- | --- | --- |
| Visitante (sem login) | Entrar; buscar comunidades pelo nome; criar a própria conta em um dos três modos (RN126): para controlar os próprios empréstimos (uso pessoal), com um código de convite (convidado) ou escolhendo a comunidade, que fica pendente até o administrador dela aprovar (RN77) | Ver ou alterar qualquer dado (RN01); escolher o papel ou criar conta administradora (RN77); criar comunidade (RN96) |
| Administrador da plataforma (com login) | Acesso a tudo e a todos (RN98): criar, renomear, ativar e desativar comunidades e indicar os administradores (RN96, RN104); cadastrar contas, redefinir senhas, desativar e reativar contas, dar e tirar a condição de administrador da plataforma (RN64, RN106); em qualquer comunidade, aprovar, recusar e suspender participações e escolher as permissões dos papéis; trabalhar nos dados de um membro (RN72, RN105); nas comunidades em que participa, fazer tudo o que o membro faz; sair | Desativar ou rebaixar o último administrador da plataforma ativo (RN67, RN106); excluir conta; ler dados de várias comunidades de uma vez: o isolamento vale também para ele (RN99); entrar no uso pessoal de outra conta (RN122); as mesmas restrições de negócio do dono (RN05–RN62) |
| Administrador da comunidade (com login) | Dentro da própria comunidade: aprovar e recusar cadastros pendentes, suspender e reativar membros, promover e rebaixar administradores (RN100, RN101, RN104); escolher as permissões dos papéis (RN68); ver e alterar objetos, contatos e empréstimos de qualquer membro dela (RN72); tudo o que o membro faz; sair | Ver ou alterar qualquer coisa de outra comunidade (RN99); ver de quais outras comunidades um membro participa (RN98); desativar a conta de alguém ou redefinir a senha (RN64); suspender ou rebaixar o último administrador da comunidade (RN101); criar comunidade (RN96) |
| Membro (com login) | Em cada comunidade em que está aprovado: gerenciar objetos, contatos, empréstimos, renovações, devoluções e registros de não devolução da própria participação; ver o painel e os históricos; escolher as datas não úteis (RN57, RN78); cancelar empréstimo registrado por engano (RN60); ver os objetos da comunidade, pedir para pegar um objeto de outro membro e cancelar o próprio pedido (RN109, RN112, RN115); aprovar ou recusar os pedidos feitos para os seus objetos (RN116) — aprovar já registra o empréstimo (RN117, RN144); gerar convite e desfazer a ligação de um contato (RN81, RN83); confirmar ou recusar a devolução informada (RN91, RN92); usar a área "Peguei emprestado" (RN84, RN86, RN89); pedir para participar de outra comunidade (RN103); escolher a comunidade em que trabalha (RN102); informar o telefone e ligar os avisos pelo WhatsApp em "Minha conta" e usar o menu pelo WhatsApp (RN129–RN136); trocar a própria senha e manter os dados pessoais (nome completo, apelido e CPF) em "Minha conta" (RN140, RN141, RN143); sair. As ações de cadastro, alteração e exclusão dependem das permissões do papel Membro na comunidade (RN68) | Ver dados de outra conta ou de outra comunidade (RN03, RN99); fazer ação que o administrador da comunidade não permitiu (RN71); gerenciar contas, participações e permissões (RN64, RN100); excluir objeto ou contato com empréstimo em aberto (RN09, RN11); renovar empréstimo atrasado (RN29); emprestar objeto extraviado (RN41); emprestar para contato com empréstimo atrasado (RN20); registrar empréstimo retroativo sobreposto a um empréstimo anterior (RN16); ver o nome, telefone, e-mail ou observação que o dono cadastrou para o contato ligado a ele (RN88); ver, na vitrine, com quem está um objeto emprestado ou qualquer dado de contato (RN110); pedir o próprio objeto ou um objeto extraviado (RN114); responder a pedido de objeto de outro membro (RN116) |
| Dono do uso pessoal (com login) | No próprio uso pessoal, que é uma comunidade de uma conta só em que ele é o administrador: gerenciar objetos, contatos, empréstimos, renovações, devoluções e datas não úteis, gerar convites e usar "Peguei emprestado" (RN119, RN121); criar o uso pessoal se ainda não tem, e participar de outras comunidades como qualquer conta (RN103, RN120) | Ter membros, outros administradores, vitrine, pedidos ou permissões no uso pessoal (RN121); renomeá-lo (RN121); ser visto pela plataforma (RN122) |
| Convidado (com login) | Na comunidade do contato a que está ligado: ver os empréstimos dos contatos ligados à conta, abrir o detalhe e informar a devolução com foto, e usar um código de convite (RN124, RN127); ver "Minhas comunidades"; usar "Minha conta", inclusive para trocar a própria senha e manter os dados pessoais (RN130, RN140, RN141, RN143) | Qualquer outra área ou ação, inclusive objetos, contatos, empréstimos, vitrine, pedidos, participações e permissões (RN124); trabalhar em outra conta com `?conta=` (RN124); ver dado da comunidade além dos empréstimos dos contatos ligados a ele (RN88) |
| Contato sem conta ligada | Nada no sistema; aparece como dado cadastrado pelo dono. Pelo WhatsApp, recebe os avisos dos empréstimos dele e os lembretes de prazo e de atraso (RN145, RN146) se o dono marcou "A pessoa concordou em receber avisos pelo WhatsApp" depois de perguntar a ela (RN129, RN133, RN152) e responde SAIR ou VOLTAR (RN132) | Acessar, visualizar ou alterar qualquer informação; usar as opções do menu do WhatsApp (recebe a lista do que pegou e está em aberto, ou o convite para criar a conta, RN136); religar os avisos depois de ter respondido SAIR só pelo dono (RN132) |

## 5. Regras de negócio

Cada regra numerada, atômica e testável.

**Acesso**

- RN01 — Todo acesso ao sistema exige login, exceto a tela de entrar, a de criar a própria conta (RN77) e a busca de comunidades que ela usa. Sem login, o sistema mostra apenas a tela de entrar; qualquer outro endereço leva para ela, e o servidor recusa todo pedido de dados sem login.
- RN02 — Para cadastrar uma conta, são obrigatórios um e-mail válido, ainda não usado por outra conta, um nome de usuário (RN74), uma senha inicial com pelo menos 8 caracteres e, no cadastro feito pela plataforma, a comunidade e o papel iniciais (RN64). *(Revista: no lugar do perfil, a comunidade e o papel.)*
- RN03 — *(Revista pela vitrine, RN109.)* Cada conta vê e altera apenas os objetos, contatos e empréstimos da própria participação, na comunidade em que está trabalhando (RN99). Exceção de leitura: todo membro vê, na tela "Explorar comunidade", os objetos de todos os membros aprovados dessa comunidade, sem dados de contato nem de quem pegou emprestado (RN109, RN110). O administrador da comunidade vê e altera os de qualquer membro dela (RN72); o administrador da plataforma, os do membro que escolher, em qualquer comunidade (RN105). Nenhuma conta vê dados de outra comunidade. Quem pegou emprestado vê, na área "Peguei emprestado", só os empréstimos dos contatos ligados à conta (RN86–RN88).
- RN04 — Se o e-mail ou nome de usuário ou a senha estiverem errados, o sistema exibe "Usuário ou senha incorretos", sem indicar qual dos dois está errado.

**Objetos**

- RN05 — Um objeto pode ter no máximo um empréstimo em aberto por vez.
- RN06 — O nome do objeto é obrigatório e tem de 1 a 100 caracteres, desconsiderando espaços nas pontas.
- RN07 — A categoria é obrigatória e deve ser uma das opções: CD, DVD/Blu-ray, Video game, Livro, Jogo de tabuleiro, Ferramentas, Outros.
- RN08 — O estado de conservação é obrigatório e deve ser um dos valores: Novo, Ótimo, Bom, Regular, Danificado.
- RN09 — Um objeto com empréstimo em aberto não pode ser excluído.
- RN10 — O status exibido do objeto é calculado: "Emprestado" se houver empréstimo em aberto; "Extraviado" se o último empréstimo foi encerrado como não devolvido; "Disponível" nos demais casos. Para objeto emprestado, a lista de objetos e o detalhe do objeto mostram com quem ele está e a data limite, no formato "Emprestado — com Ana Souza até 17/11/2026". Se o empréstimo estiver atrasado, o texto termina com "(atrasado)".
- RN79 — O objeto pode ter uma foto, opcional, cadastrada pelo dono no cadastro ou na edição do objeto, para mostrar o estado de conservação dele. A foto deve ser JPEG, PNG ou WebP, de até 5 MB; o sistema a reduz para no máximo 1024 pixels no lado maior, gira conforme a orientação gravada pela câmera e remove os dados guardados no arquivo, como a localização (GPS). O dono troca ou remove a foto quando quiser; ao excluir o objeto, a foto é excluída junto. A foto aparece no detalhe do objeto e nos cartões da tela inicial (RN80), e só quem vê o objeto vê a foto (RN03); quem pegou emprestado vê a foto atual do objeto no empréstimo ligado à conta dele (RN87). Mensagens: "A foto deve ser uma imagem JPEG, PNG ou WebP" e "A foto deve ter até 5 MB"; com erro, a foto anterior continua. Enviar e remover a foto segue a permissão de editar objeto.
- RN95 — O objeto tem um campo "Observação" opcional, de até 500 caracteres, no cadastro e na edição, com a dica "Detalhes técnicos: modelo, voltagem, acessórios, defeitos conhecidos…". Espaços nas pontas são desconsiderados, e observação vazia fica sem valor. A observação aparece no detalhe do objeto e, para quem pegou emprestado, no detalhe do empréstimo (RN87). Mensagem: "A observação deve ter até 500 caracteres", junto com os outros erros do formulário (RN06–RN08); nada é salvo.

**Contatos**

- RN11 — Um contato com empréstimo em aberto não pode ser excluído.
- RN12 — O nome do contato é obrigatório (1 a 100 caracteres). Telefone e e-mail são opcionais, mas, se informados, devem ter formato válido.

**Empréstimos**

- RN13 — Para registrar um empréstimo, são obrigatórios: objeto, contato, data do empréstimo e prazo em dias.
- RN14 — Só pode ser emprestado um objeto com status "Disponível" (consequência da RN05 e da RN41).
- RN15 — A data do empréstimo vem preenchida com a data de hoje (RN22) e não pode ser uma data futura.
- RN16 — A data do empréstimo não pode ser anterior à data de devolução do empréstimo mais recente do mesmo objeto. Pode ser igual a ela (o objeto voltou e saiu de novo no mesmo dia).
- RN17 — O prazo é um número inteiro de pelo menos 1 dia, sem limite máximo.
- RN18 — A data limite é calculada como data do empréstimo + prazo em dias. O dono não a edita diretamente.
- RN19 — O estado de conservação do objeto no momento da saída fica gravado no empréstimo e não muda se o objeto for editado depois.
- RN20 — Um contato com qualquer empréstimo atrasado não pode receber novo empréstimo até que todos os seus atrasos sejam encerrados.
- RN21 — O empréstimo tem um campo de observação opcional (até 500 caracteres), editável enquanto estiver em aberto, por exemplo para anotar "vou precisar de volta no dia 10".

**Prazo, vencimento e atraso**

- RN22 — Toda referência a "hoje" nas validações e nos cálculos (RN15, RN23, RN28, RN34, RN45, RN52) usa a data atual no horário de Brasília (America/Sao_Paulo), independentemente do fuso do computador.
- RN23 — A data limite e os dias faltantes são sempre exibidos juntos: na tela de novo empréstimo (assim que o prazo é preenchido), na lista de empréstimos e no detalhe. Os dias faltantes são data limite − hoje; quando forem 0, o texto é "vence hoje".
- RN24 — Todo vencimento acontece às 23:59 do dia, no horário de Brasília. O empréstimo continua em dia até o fim desse minuto e passa a atrasado às 00:00 do dia seguinte.
- RN25 — Dia útil é de segunda a sexta-feira, exceto feriados nacionais e os pontos facultativos que estão na lista de datas não úteis do dono (RN57). Essas datas, inclusive as móveis (Carnaval, Sexta-feira Santa e Corpus Christi), são calculadas automaticamente pelo sistema para qualquer ano, sem cadastro manual. Quando o dono edita as datas de um ponto para um ano, valem as datas editadas nesse ano (RN57). Também não são dias úteis as outras datas cadastradas pelo dono (RN78).
- RN26 — Se a data limite não for dia útil, ou se o dia seguinte à data limite não for dia útil, o vencimento efetivo passa para as 23:59 do primeiro dia útil posterior à data limite. Nos demais casos, o vencimento efetivo é a própria data limite às 23:59.
- RN27 — Um empréstimo é considerado atrasado quando o momento atual, no horário de Brasília, é posterior ao vencimento efetivo e ele ainda não foi encerrado.
- RN28 — Durante a tolerância, o empréstimo exibe "Prazo venceu em DD/MM/AAAA; devolução sem atraso até DD/MM/AAAA". Quando atrasado, exibe "Atrasado há N dias", em que N = hoje − data do vencimento efetivo.

**Renovação**

- RN29 — Só um empréstimo ativo pode ser renovado. Empréstimos atrasados ou encerrados não podem. O bloqueio vale só para o empréstimo atrasado: os outros empréstimos ativos do mesmo contato podem ser renovados normalmente.
- RN30 — Na renovação, o dono informa N dias adicionais (N inteiro ≥ 1, sem limite máximo). A nova data limite é a data limite atual + N.
- RN31 — Cada renovação fica registrada no histórico do empréstimo com a data da renovação, os dias adicionados, a data limite anterior e a nova.

**Devolução**

- RN32 — Só um empréstimo em aberto pode ter devolução registrada.
- RN33 — Para registrar a devolução, são obrigatórios a data de devolução e o estado de conservação no retorno (mesma escala da RN08).
- RN34 — A data de devolução vem preenchida com a data de hoje (RN22), não pode ser futura e não pode ser anterior à data do empréstimo.
- RN35 — Ao registrar a devolução, o estado de conservação do objeto passa a ser o estado informado no retorno.
- RN36 — Se a data de devolução for posterior à data do vencimento efetivo, a devolução é marcada "com atraso" e os dias de atraso são data de devolução − data do vencimento efetivo. Os dias de atraso ficam gravados no momento do registro da devolução.
- RN37 — A devolução pode ser registrada antes da data limite. Se o dono marcar a opção "Solicitada pelo dono", a justificativa (5 a 500 caracteres) passa a ser obrigatória.

**Perda ou não devolução**

- RN38 — Só um empréstimo em aberto pode ser registrado como não devolvido.
- RN39 — Para registrar a não devolução, são obrigatórios a data em que o objeto deveria ter sido devolvido (vem preenchida com a data limite atual) e o motivo (texto de 5 a 500 caracteres).
- RN40 — A data em que o objeto deveria ter sido devolvido não pode ser anterior à data do empréstimo.
- RN41 — O registro de não devolução encerra o empréstimo e o objeto passa ao status "Extraviado", que não pode ser emprestado.

**Lista de empréstimos**

- RN42 — A situação de cada empréstimo, para fins de filtro, é uma das seguintes: Vigente (empréstimo ativo, inclusive em tolerância), Atrasado ou Encerrado (devolvido ou não devolvido).
- RN43 — A lista de empréstimos abre filtrada por Vigente e Atrasado, ordenada pela data limite da mais próxima para a mais distante. O dono pode marcar ou desmarcar cada situação, inclusive Encerrado.

**Painel da tela inicial**

- RN44 — A tela inicial exibe o painel com as seções "Vencem em breve" e "Atrasados", calculadas no momento em que a tela é aberta ou recarregada. Seção sem itens exibe "Nenhum empréstimo vence nos próximos dias" ou "Nenhum empréstimo atrasado".
- RN45 — Um empréstimo está com prazo próximo quando está ativo e a data de hoje é igual ou posterior à data limite − 2 dias, até o vencimento efetivo.
- RN46 — Cada empréstimo com prazo próximo aparece em "Vencem em breve" com objeto, contato, data limite e o texto "vence em 2 dias", "vence amanhã", "vence hoje" ou, na tolerância, o texto da RN28. Os itens são ordenados pela data limite.
- RN47 — O aviso de prazo próximo deixa de ser exibido quando o empréstimo é encerrado, quando passa a atrasado ou quando é renovado para uma data limite fora da janela da RN45.
- RN48 — Cada empréstimo atrasado aparece em "Atrasados" com objeto, contato e o texto "atrasado há N dias" (RN28), do mais atrasado para o menos atrasado.
- RN49 — O alerta de atraso de um empréstimo sai do painel apenas quando ele é encerrado pelo registro da devolução ou da não devolução.
- RN80 — Abaixo do painel, a tela inicial mostra a seção "Empréstimos em aberto": um cartão por empréstimo vigente ou atrasado, com a foto do objeto (RN79; sem foto, um quadro com o ícone da categoria), o nome do objeto, "com <contato>", a data limite com o prazo (como na lista de empréstimos) e a situação. Os cartões seguem a ordem da data limite, da mais próxima para a mais distante; clicar no cartão abre o detalhe do empréstimo. Sem empréstimos em aberto, a seção mostra "Nenhum empréstimo em aberto". Em telas pequenas, os cartões ficam um abaixo do outro.

**Histórico do objeto**

- RN50 — O histórico do objeto lista todos os empréstimos desse objeto, do mais recente para o mais antigo.
- RN51 — Cada item do histórico mostra: contato, data do empréstimo, data limite final, data de encerramento, situação, tempo emprestado, se houve atraso (e quantos dias), estado de conservação na saída e no retorno, renovações, observações e, se houver, a justificativa da devolução solicitada pelo dono ou o motivo da não devolução.
- RN52 — O tempo emprestado, em dias corridos, é a data de encerramento − data do empréstimo. Para empréstimo em aberto, usa-se a data de hoje. Para não devolvido, usa-se a data em que deveria ter sido devolvido.
- RN53 — "Houve atraso" é "Sim" quando o empréstimo foi devolvido com atraso (RN36) ou está atrasado (RN27); nos demais casos é "Não". Para não devolvido, o histórico mostra "Não devolvido" no lugar.
- RN54 — Ao excluir um contato sem empréstimo em aberto, os empréstimos encerrados dele continuam no histórico dos objetos, mas o contato aparece como "Contato removido".
- RN55 — Ao excluir um contato, os textos livres dos empréstimos dele (observação, justificativa da devolução solicitada pelo dono e motivo da não devolução) são apagados e passam a ser exibidos como "Texto removido junto com o contato". Datas, estados de conservação, situação, renovações e atrasos continuam no histórico.
- RN56 — Ao excluir um objeto, o histórico dele é excluído junto.

**Pontos facultativos**

- RN57 — Nas configurações da conta (por comunidade, RN97), a lista de datas não úteis (RN78) mostra, junto com as outras datas, os pontos facultativos que contam como dia não útil: "Carnaval (segunda e terça)", "Quarta-feira de Cinzas" e "Corpus Christi", com as datas do ano atual e a indicação "Ponto facultativo, calculado todo ano". O dono exclui um ponto da lista (ele volta a ser dia útil) e o inclui de novo pelo botão "Cadastrar data", escolhendo o nome do ponto: a data é a calculada pelo sistema. O dono também edita um ponto da lista, conforme a realidade dele: nome, justificativa (opcional) e as datas do ano atual (no Carnaval, um ou os dois dias). Nome e justificativa valem todo ano; as datas editadas valem só no ano atual, e nos anos seguintes o sistema volta a calculá-las; datas iguais às calculadas desfazem a edição. Mensagens: as da RN78 para o nome e a justificativa, "Informe a data", "A data deve ser de <ano>" e "Informe no máximo 2 datas" (Carnaval) ou "Informe no máximo 1 data". Feriados nacionais não aparecem na lista e não podem ser excluídos.
- RN58 — Toda conta nova (em cada comunidade em que entra, RN97) começa com a sugestão do sistema: Carnaval e Corpus Christi na lista de datas não úteis; Quarta-feira de Cinzas fora da lista (útil).
- RN59 — Uma alteração nos pontos facultativos (incluir, excluir ou editar) ou nas outras datas não úteis (RN78) vale imediatamente para todos os empréstimos em aberto, cujo vencimento efetivo é recalculado. Devoluções já registradas mantêm os dias de atraso gravados (RN36).
- RN78 — Nas configurações, a conta, na comunidade em que está trabalhando (RN97), tem uma lista de datas não úteis, em ordem de data, com os pontos facultativos (RN57) e outras datas que o dono cadastra (por exemplo, feriados estaduais e municipais), pelo botão "Cadastrar data". Cada data tem: data inicial (obrigatória), data final (opcional), nome do feriado (obrigatório, texto livre de até 60 caracteres, com sugestões ao digitar) e justificativa (opcional, até 200 caracteres). Sem data final, ou com data final igual à inicial, a data vale para um dia só. Com data final posterior à inicial, é um período: todos os dias da data inicial à final, inclusive, deixam de ser úteis, e o período tem no máximo 60 dias, contando os dois extremos. A data ou o período vale só para os dias informados, sem se repetir nos anos seguintes. As datas aparecem em lista, em ordem de data inicial, e podem ser editadas e excluídas; o período aparece em uma linha só, "DD/MM/AAAA a DD/MM/AAAA". Nenhum dia pode estar em duas datas ou períodos da conta. Mensagens: "Informe a data", "Data final inválida", "A data final não pode ser anterior à data inicial", "O período deve ter no máximo 60 dias", "Informe o nome do feriado", "O nome do feriado deve ter até 60 caracteres" e "A justificativa deve ter até 200 caracteres", que aparecem juntas; depois delas, "Essa data já está cadastrada" (data de um dia já incluída em outra data ou período da conta) ou "O período inclui uma data já cadastrada" (período com algum dia já cadastrado). Com erro, nada é salvo. Sem datas cadastradas, a lista mostra "Nenhuma data cadastrada". Cadastrar, editar e excluir datas segue as permissões de pontos facultativos. A lista e as edições são de cada conta: o que um dono configura não muda a configuração nem os vencimentos de outra conta (RN03).

**Cancelamento de empréstimo**

- RN60 — *(Revista: era exclusão.)* O dono pode cancelar qualquer empréstimo, em aberto ou encerrado, para corrigir um registro feito por engano. O cancelamento exige confirmação ("Cancelar o empréstimo de [objeto] para [contato]? Ele continua no histórico do objeto, marcado como cancelado, e deixa de contar para o status do objeto, os prazos e o painel.") e não apaga nada: o empréstimo, as renovações, o aviso e as fotos ficam guardados, com a data do cancelamento e quem cancelou. Cancelar de novo dá "Este empréstimo já foi cancelado". Não existe função de excluir empréstimo.
- RN61 — *(Revista: era exclusão.)* O empréstimo cancelado deixa de contar para tudo, como se não existisse: status do objeto (RN10, inclusive o último encerramento que dá "Extraviado"), bloqueio do contato (RN20), última devolução usada na RN16, sobreposição de empréstimo retroativo, empréstimo em aberto que impede excluir objeto ou contato (RN09, RN11), painel (RN44) e a área "Peguei emprestado" de quem pegou. Ele só aparece no histórico do objeto (RN50) e na lista de empréstimos com o filtro "Cancelado" (RN118).
- RN62 — O cancelamento não altera o estado de conservação atual do objeto. Se a devolução cancelada tiver mudado esse estado (RN35), o dono corrige editando o objeto.

**Papéis, contas, comunidades e permissões**

- RN63 — *(Revista pelas comunidades.)* O acesso a dados acontece sempre dentro de uma comunidade, e em cada uma a conta tem um papel: Administrador ou Membro (RN97). Além disso, a conta pode ser administradora da plataforma (RN98, RN106), o que não é um papel de comunidade. Os perfis Dono e Contato deixaram de existir: todo membro empresta, pega emprestado e usa a área "Peguei emprestado" (RN86), conforme as permissões do papel dele na comunidade (RN68). Há ainda o acesso de convidado, que dá só a área "Peguei emprestado" sem participação (RN123, RN124), e o uso pessoal, uma comunidade de uma conta só (RN119). Depois de entrar, a conta vai para a tela inicial da comunidade em que está trabalhando (RN102); o convidado, para "Peguei emprestado" (RN124). Pedido de dados sem comunidade, ou numa comunidade em que a conta não está aprovada nem é convidada, é recusado com "Você não tem permissão para esta ação" (RN99).
- RN64 — *(Revista pelas comunidades.)* Só a plataforma cadastra contas para outras pessoas (sempre com uma comunidade e um papel iniciais, e a participação já Aprovada), redefine a senha (mínimo de 8 caracteres, RN02), desativa e reativa contas e dá ou tira a condição de administrador da plataforma (RN106). O visitante só cria a própria conta, como Membro pendente (RN77). O administrador da comunidade **nunca** mexe na conta (desativar, senha), porque isso derrubaria a pessoa nas outras comunidades: ele só mexe na participação (RN100, RN101).
- RN65 — A primeira conta de administrador da plataforma é criada na instalação do sistema, fora das telas, com e-mail e senha definidos na configuração do servidor. *(Revista: a conta criada assim é administradora da plataforma.)*
- RN66 — Conta desativada (pela plataforma) não entra no sistema: com e-mail e senha corretos, o sistema exibe "Conta desativada. Fale com o administrador do sistema" (403, não 401); com e-mail ou senha errados, vale a RN04. Quem estava conectado com a conta perde o acesso na próxima ação. Os objetos, contatos e empréstimos da conta desativada ficam guardados e voltam com a reativação. A suspensão de um membro (RN101) é outra coisa: vale só na comunidade que a decidiu.
- RN67 — *(Revista pelas comunidades.)* O sistema não permite desativar a última conta de administrador da plataforma ativa nem tirar dela essa condição. A tentativa é recusada com "É preciso manter pelo menos um administrador da plataforma ativo" (RN106). A regra equivalente para cada comunidade é a RN101, com "É preciso manter pelo menos um administrador na comunidade". A mensagem antiga, "É preciso manter pelo menos um administrador ativo", deixou de existir.
- RN68 — Quem administra a comunidade (o administrador dela ou a plataforma) escolhe, em uma lista fixa, quais ações o papel Membro pode fazer **naquela comunidade**: cadastrar objeto (HU02), editar objeto (HU04), excluir objeto (HU05), cadastrar contato (HU06), editar contato e excluir contato (HU07), registrar empréstimo (HU08), renovar empréstimo (HU09), registrar devolução (HU10), registrar não devolução (HU11), escolher os pontos facultativos (HU16) e cancelar empréstimo (HU17; na tela de permissões, a coluna "Excluir" dos empréstimos aparece como "Cancelar"). A escolha vale para todos os membros da comunidade e não afeta nenhuma outra. *(Revista: era por perfil Dono, único para o sistema.)*
- RN69 — Todas as permissões da RN68 começam permitidas, inclusive numa comunidade nova (a criação da comunidade grava os padrões, RN96). Uma mudança vale imediatamente para todos os membros da comunidade, inclusive os que estão conectados.
- RN70 — Consultar objetos, contatos, empréstimos, painel e histórico é sempre permitido ao membro, na própria participação. O papel Administrador tem sempre todas as permissões da RN68 e não pode ser restringido nelas.
- RN71 — Quando uma ação não é permitida, a opção não aparece na tela. Se o pedido chegar mesmo assim, é recusado com "Você não tem permissão para esta ação" e nada é salvo.
- RN72 — *(Revista pelas comunidades.)* O administrador da comunidade (ou a plataforma) escolhe em qual conta de membro dela vai trabalhar, inclusive a própria: só vale conta com participação Aprovada na comunidade do pedido, e conta de fora é tratada como inexistente ("Conta não encontrada"). O sistema mostra o e-mail da conta escolhida em todas as telas de dados. Todas as regras de objetos, contatos e empréstimos (RN05–RN62) valem para a conta escolhida, inclusive os pontos facultativos dela (RN57). Para a plataforma numa comunidade em que não participa, vale a RN105.
- RN73 — Um empréstimo liga sempre um objeto e um contato da mesma conta e da mesma comunidade (RN99).
- RN94 — *(Removida.)* "Quero emprestar meus objetos" perdeu o sentido: não há mais perfis Dono e Contato, e todo membro empresta (RN63, D53). O número fica reservado, para não renumerar as demais regras.

**Comunidades, participação e isolamento**

- RN96 — A comunidade tem nome obrigatório e único, sem diferenciar maiúsculas de minúsculas, e pode estar ativa ou desativada. Só a plataforma cria comunidades, renomeia, ativa e desativa (o uso pessoal é criado automaticamente para a conta, RN119, e não se renomeia, RN121). Mensagens: "Informe o nome da comunidade" (nome vazio) e "Já existe uma comunidade com este nome". A comunidade nova nasce com as permissões padrão (RN69) e sem administrador; o primeiro é indicado pela plataforma (RN104). Comunidade desativada deixa de aceitar entrada, pedidos de participação e busca: ninguém trabalha nela, mas os dados ficam guardados e voltam com a reativação. A busca pública de comunidades devolve só nome (e identificador) das ativas, sem o uso pessoal (RN121), cujo nome contém o texto digitado, sem diferenciar maiúsculas, a partir de 3 letras (menos que isso, lista vazia), em ordem de nome e com no máximo 10.
- RN97 — A participação liga uma conta a uma comunidade, com papel (Administrador ou Membro) e situação: Pendente (pediu, aguarda o administrador da comunidade), Aprovada ou Suspensa. É única por conta e comunidade. Só a participação Aprovada, em comunidade ativa, dá acesso a dados. A participação guarda quando foi pedida e quem a decidiu. Os pontos facultativos de cada conta (RN57, RN58) e as datas não úteis (RN78) são **por participação/comunidade**: o calendário do dono é por comunidade, e as regras de devolução (RN25–RN28) seguem o calendário do dono.
- RN98 — Há três papéis. **Administrador da plataforma**: a equipe de TI, com acesso a tudo e a todos; cria comunidades, indica administradores, cadastra e gerencia contas (RN64) e trabalha em qualquer comunidade. **Administrador da comunidade**: administra tudo dentro da própria comunidade (cadastros, membros, permissões, suporte da RN72) e não vê nada de fora dela; em particular, não vê de quais outras comunidades um membro participa. **Membro**: empresta e pega emprestado nas comunidades em que foi aprovado. O administrador da comunidade não desativa a conta de ninguém nem redefine senha (RN64).
- RN99 — **Isolamento.** Uma comunidade nunca vê nem altera dados de outra, nem é influenciada por ela: usuários, objetos, empréstimos, bloqueios, permissões, nada. Vale por duas camadas, e nenhuma depende da outra. (1) No código: todo pedido de dados informa a comunidade em que a conta trabalha (cabeçalho `X-Comunidade`); o sistema confere que a conta tem participação Aprovada nela, em comunidade ativa, ou que é administradora da plataforma (menos no uso pessoal de outra conta) ou convidada (só em "Peguei emprestado"); sem isso, 403 "Você não tem permissão para esta ação" (a mesma mensagem, para não revelar se a comunidade existe); toda consulta filtra também pela comunidade; id de outra comunidade é tratado como inexistente (404); `?conta=` só aceita conta aprovada na comunidade do pedido. (2) No banco: Row-Level Security em todas as tabelas de dados, que recusa linhas de outra comunidade mesmo numa consulta que esqueceu o filtro. Não há exceção para a plataforma: dentro de uma comunidade ela trabalha como os outros, e nenhuma tela lê dados de várias comunidades de uma vez. Duas ressalvas: a conta também entra, só na área "Peguei emprestado", na comunidade em que é convidada (RN123, RN124), e a plataforma não entra no uso pessoal de outra conta (RN122). Para achar o convidado e o código sem saber a comunidade, três tabelas ficam fora do RLS e guardam só identificadores e o código, nunca dado do dono: a ligação do convidado, o índice de convites e as tentativas de código sem comunidade (D68); todo dado continua sendo lido com a comunidade definida e filtrado por ela.
- RN100 — **Aprovação.** O administrador da comunidade (ou a plataforma) vê a lista "Cadastros pendentes" (nome de usuário, e-mail, data do pedido) e aprova ou recusa. Com cadastros pendentes, o painel dele mostra um destaque que leva à lista. Aprovar dá acesso, com papel Membro (ou outro, se escolhido na aprovação). Recusar apaga a participação, e a pessoa pode pedir de novo. O uso pessoal nunca tem cadastros pendentes (RN121). Só se recusa participação pendente: "Só é possível recusar cadastros pendentes" (409).
- RN101 — **Suspensão e último administrador.** O administrador da comunidade (ou a plataforma) suspende e reativa membros: o suspenso deixa de entrar naquela comunidade, e os objetos, contatos e empréstimos dele ficam guardados e voltam com a reativação. O papel só muda em participação Aprovada (ou junto da aprovação). Não é possível suspender, rebaixar ou remover o **último administrador aprovado** da comunidade: "É preciso manter pelo menos um administrador na comunidade" (409). Quem está suspenso e tenta pedir participação de novo recebe "Sua participação nesta comunidade está suspensa. Fale com o administrador da comunidade" (409).
- RN102 — **Comunidade em que se trabalha.** Quem participa de mais de uma comunidade (e a plataforma, que vê todas as ativas) escolhe em qual está trabalhando, num seletor discreto do menu lateral, antes de "Trabalhando na conta" (RN72). A escolha fica guardada na sessão do navegador; trocar de comunidade volta para o Início e zera a conta de trabalho. Todas as telas de dados (Início, Meus objetos, Contatos, Emprestei, Configurações, Peguei emprestado) mostram só a comunidade escolhida. Ao entrar com mais de uma, começa na última usada ou, sem registro, na primeira por nome. Telas: "Membros" (administrador da comunidade), "Comunidades" e "Contas" (plataforma) e "Minhas comunidades" (todos, com a situação de cada uma). *(Revista pelo uso pessoal e pelo convidado.)* O seletor lista as entradas da sessão, com os nomes "Uso pessoal", "Empréstimos de <usuário do dono>" (convidado no uso pessoal dele) e o nome da comunidade, nesta ordem: o uso pessoal, as comunidades por nome e as de convidado; ele aparece quando há mais de uma entrada. A plataforma não vê o uso pessoal de outras contas (RN122). "Minhas comunidades" mostra também o uso pessoal e as comunidades de convidado ("Convidado — só Peguei emprestado").
- RN103 — **Participar de outra comunidade.** A conta logada pede participação em outra comunidade, com a mesma busca da criação de conta (RN96); nasce Pendente, papel Membro. Pedir numa comunidade em que já está Pendente ou Aprovada não faz nada de novo; Suspensa: mensagem da RN101; depois de recusada, pode pedir de novo. Comunidade vazia, inexistente ou inativa: "Escolha a comunidade". Pedir participação no uso pessoal de alguém, que não é uma comunidade que se escolhe, dá "Escolha a comunidade" (RN121). Quem entra sem nenhuma participação ativa (todas recusadas, suspensas ou em comunidades desativadas), sem uso pessoal nem acesso de convidado e que não é da plataforma vê só a tela "Participar de uma comunidade", com a busca e as opções "Usar só para os meus empréstimos" (RN120) e "Tenho um código" (RN127).
- RN104 — **Administradores.** O primeiro administrador de uma comunidade nova é indicado pela plataforma, na tela Comunidades, por e-mail ou nome de usuário: uma conta existente ganha na hora participação Aprovada como Administrador; se a conta não existe, "Conta não encontrada", e a plataforma pode cadastrá-la na tela Contas já com essa participação (RN64). Depois, o administrador da comunidade (ou a plataforma) promove e rebaixa **só membros já Aprovados** dela. O uso pessoal não aceita outros administradores: "O uso pessoal não aceita outros administradores" (RN121).
- RN105 — **Plataforma numa comunidade em que não participa.** Usa as permissões do papel Administrador daquela comunidade e não tem dados próprios ali: cadastra e altera só nos dados de um membro escolhido em "Trabalhando na conta". Sem conta escolhida, as telas de dados juntam os membros, e cadastrar pede a escolha: "Escolha a conta em que vai trabalhar" (422). Ela não aparece na lista de Membros nem em "Trabalhando na conta" dessa comunidade, a não ser que participe dela. Esta regra não vale para o uso pessoal de outra conta, em que a plataforma não entra (RN122).
- RN106 — **Administrador da plataforma.** Só outro administrador da plataforma dá ou tira essa condição, na tela Contas. Não é possível desativar nem rebaixar o último administrador da plataforma ativo: "É preciso manter pelo menos um administrador da plataforma ativo" (409, RN67).
- RN107 — *(Revista: o código deixou de valer só na comunidade escolhida, RN127.)* **Convites dentro da comunidade.** Contatos, convites e ligações (RN81–RN85) são da comunidade do dono. O código de convite vale em qualquer comunidade, porque o sistema acha a comunidade pelo próprio código (RN127, D68). A área "Peguei emprestado" mostra só os empréstimos da comunidade escolhida.
- RN108 — **Migração dos dados atuais.** O banco existente é migrado sem perda e de forma repetível: cria-se a "Comunidade inicial" se não houver comunidade; cada conta ganha participação Aprovada nela (conta Administrador: papel Administrador e administrador da plataforma; Dono e Contato: Membro), levando os pontos facultativos; todos os dados e as permissões atuais (Administrador para Administrador, Dono para Membro) vão para ela; o Row-Level Security é ligado por último. O administrador criado na instalação (RN65) é administrador da plataforma.

**Objetos da comunidade e pedidos**

- RN109 — **Vitrine da comunidade.** A tela "Explorar comunidade" mostra, para qualquer membro aprovado (e para a plataforma), os objetos de todos os membros com participação Aprovada na comunidade em que está trabalhando, inclusive os dele, marcados "Seu objeto". Objetos de membro pendente ou suspenso não aparecem. A tela é só de consulta e não depende das permissões de módulo do papel (RN68). Nunca mostra objeto de outra comunidade (RN99).
- RN110 — **O que a vitrine mostra e esconde.** Cada objeto aparece com foto (ou o ícone da categoria), nome, categoria, estado de conservação, observação, nome de usuário do dono e situação (Disponível, Emprestado ou Extraviado). Para objeto emprestado, mostra "Volta até DD/MM/AAAA" (a data limite do empréstimo em aberto, com "(atrasado)" se já passou o vencimento efetivo, RN26). A vitrine nunca mostra o nome de quem está com o objeto, a data do empréstimo, nem qualquer dado do contato (RN88, D64). O empréstimo cancelado não conta (RN61).
- RN111 — **Filtros e mensagens da vitrine.** A vitrine tem caixas de situação (Disponível, Emprestado e Extraviado, todas marcadas ao abrir), filtro por categoria e busca pelo nome; ordem por nome. Lista vazia: "Nenhum objeto na comunidade"; com filtro ou busca sem resultado: "Nenhum objeto encontrado para a busca e os filtros escolhidos". Situação desconhecida: "Situação inválida: use Disponível, Emprestado ou Extraviado". A tela "Meus objetos" do dono ganha o mesmo filtro por situação, com as mesmas regras.
- RN112 — **Pedido "Quero pegar".** O membro aprovado pede, na vitrine, um objeto de outro membro, Disponível ou Emprestado. Ao escolher "Quero pegar", abre a janela "Quero pegar — <objeto>", com "Por quantos dias você quer usar?" (obrigatório, número inteiro de 1 a 365) e "Recado para o dono (opcional)" (até 200 caracteres). Mensagens, juntas e nesta ordem: "Informe por quantos dias quer usar", "O prazo deve ser de 1 a 365 dias", "O recado deve ter até 200 caracteres" (junto com as da RN114, quando houver); com erro, nada é salvo nem avisado. *(Revista em 22/12/2026: antes o pedido não tinha dias nem recado; os pedidos antigos continuam sem eles.)* O pedido só registra o interesse: nasce Pendente e tem as situações Pendente, Aprovado, Recusado e Cancelado. Depois de pedir, o membro vê o pedido em "Meus pedidos" (recolhível, do mais recente para o mais antigo), com o objeto, o dono, os dias, o recado e a situação.
- RN113 — **Um pedido pendente por objeto e conta.** Quem já tem pedido Pendente para um objeto não pede de novo: "Você já tem um pedido em aberto para este objeto". Depois que o pedido é respondido ou cancelado, pode pedir outra vez. Vários membros podem pedir o mesmo objeto.
- RN114 — **Pedidos recusados pelo sistema.** Objeto do próprio membro: "Você não pode pedir o seu próprio objeto"; objeto extraviado: "Objeto extraviado não pode ser pedido"; plataforma sem participação na comunidade: "Você não tem permissão para esta ação"; objeto fora da vitrine (de outra comunidade ou de membro não aprovado): "Objeto não encontrado". Nada é salvo.
- RN115 — **Cancelar o próprio pedido.** Quem pediu cancela o pedido enquanto está Pendente. Pedido já respondido ou cancelado: "Só um pedido pendente pode ser cancelado"; pedido de outra conta: "Pedido não encontrado".
- RN116 — **O dono responde.** O dono do objeto (ou o administrador, na conta escolhida, RN72) vê os pedidos recebidos no Início ("Pedidos para os seus objetos", só os pendentes) e no detalhe do objeto ("Pedidos", de todas as situações), em ordem de chegada, com o nome de usuário de quem pediu, os dias pedidos e o recado, e aprova ou recusa os pendentes; recusar segue a permissão de editar objeto, e aprovar, que registra o empréstimo (RN117), exige também a de cadastrar empréstimo. Pedido já respondido: "Este pedido já foi respondido". Pedidos de quem deixou de estar Aprovado na comunidade não aparecem. Situação desconhecida no filtro: "Situação inválida: use Pendente, Aprovado, Recusado ou Cancelado".
- RN117 — **Aprovar empresta.** *(Revista em 22/12/2026; substitui "aprovar não cria empréstimo", D84.)* Aprovar um pedido registra, na mesma hora e numa só operação, o empréstimo do objeto para quem pediu (RN144): começa hoje (RN15) e o prazo é o informado na confirmação, que já vem com os dias do pedido (D83). Só dá para aprovar com o objeto Disponível: com ele emprestado ou extraviado, a tela não mostra "Aprovar" e diz "Dá para aprovar quando o objeto voltar.", e a recusa continua possível. Se alguma regra do empréstimo impedir, a aprovação inteira é recusada e o pedido continua Pendente. Aprovar não recusa os outros pedidos do objeto: eles continuam Pendentes, e só podem ser aprovados quando o objeto voltar. Não há fila de reserva (D29).
- RN118 — **Empréstimo cancelado.** O empréstimo cancelado (RN60) tem a situação "Cancelado" e não aceita nenhuma ação: renovar ("Só um empréstimo ativo pode ser renovado"), registrar devolução, não devolução, editar a observação e recusar aviso (com as mesmas mensagens de empréstimo encerrado, 409). Na lista de empréstimos (RN42, RN43) há o filtro "Cancelado", desmarcado por padrão: sem ele os cancelados não aparecem, e com situação desconhecida a mensagem é "Situação inválida: use Vigente, Atrasado, Encerrado ou Cancelado". No histórico do objeto (RN50) o cancelado aparece com a marca "Cancelado" e "Cancelado em DD/MM/AAAA", sem atraso (RN36 não se aplica) e sem tempo emprestado. O limite de um empréstimo em aberto por objeto (RN05) ignora os cancelados.

**Uso pessoal e convidado**

- RN119 — **Uso pessoal.** O dono pode usar o sistema só para os empréstimos que ele faz, sem entrar em nenhuma comunidade. Por baixo, o uso pessoal é uma comunidade marcada como pessoal, criada automaticamente para **uma** conta: ela é a única participante, com participação Aprovada e papel Administrador, e a comunidade nasce com as permissões padrão (RN69). Cada conta tem no máximo um uso pessoal. Tudo o que vale para as comunidades continua valendo para ele (RN99, RN102, RN107), inclusive o isolamento: o uso pessoal nunca vê nem é visto por outra comunidade.
- RN120 — **Criar o uso pessoal.** Há três caminhos: (1) na criação de conta, o modo "Quero controlar meus empréstimos" (RN126); (2) a conta que não tem nenhuma entrada usa "Usar só para os meus empréstimos", na tela "Participar de uma comunidade"; (3) quem já participa de comunidades usa "Criar meu uso pessoal", em "Minhas comunidades" (aparece só quando a conta ainda não tem). Quem já tem o uso pessoal e pede de novo recebe o mesmo, sem criar outro. A conta da plataforma também pode ter o seu. Quem tem uso pessoal pede participação em outras comunidades normalmente (RN103).
- RN121 — **Nome e privacidade do uso pessoal.** Na tela ele se chama sempre "Uso pessoal" e nunca aparece como comunidade (o nome gravado é "Uso pessoal de <nome de usuário>", para o nome continuar único, RN96). Ele não aparece na busca de comunidades (RN96) e ninguém pede participação nele ("Escolha a comunidade", RN103). Não aceita outros administradores ("O uso pessoal não aceita outros administradores") nem pode ser renomeado ("O uso pessoal não pode ser renomeado"). A conta pode ter apenas ela mesma como participante, então não há cadastros pendentes (RN100).
- RN122 — **A plataforma e o uso pessoal.** A plataforma não acessa o uso pessoal de outra conta: um pedido de dados dela nele é recusado com "Você não tem permissão para esta ação" (RN99, RN105 não valem). Ele não aparece na lista de comunidades da plataforma para trabalhar; só o uso pessoal dela mesma aparece. Na tela "Comunidades" ele aparece com a marca "Pessoal", e a plataforma pode ativá-lo e desativá-lo como as outras, mas não renomeá-lo nem indicar administradores (RN121). Uso pessoal desativado deixa de aceitar entrada, como qualquer comunidade (RN96).
- RN123 — **Convidado: quem é.** É convidada, numa comunidade C, a conta ligada (RN82) a um contato de C que **não** tem participação Aprovada em C. Vale para qualquer comunidade, inclusive o uso pessoal de outra conta. Não há participação nem aprovação do administrador: o acesso nasce da ligação (RN127). Quem tem a ligação e a participação Pendente ou Suspensa na mesma comunidade entra como convidado; quem tem participação Aprovada continua com o acesso de membro, e a ligação só vale para ver os empréstimos (RN127). Comunidade desativada não aceita convidado (RN96).
- RN124 — **Convidado: o que acessa.** Na comunidade do contato, a conta tem o papel "Convidado" (sem participação) e acessa **só** a área "Peguei emprestado" (RN86–RN89): ver os empréstimos dos contatos ligados a ela, abrir o detalhe, informar a devolução e usar um código de convite. Qualquer outra área ou ação (objetos, contatos, empréstimos, painel, configurações, vitrine, pedidos, participações, permissões) e o uso de `?conta=` são recusados com "Você não tem permissão para esta ação". O convidado nunca vê dado da comunidade além dos empréstimos dos contatos ligados a ele (RN88). O menu mostra só "Peguei emprestado" e "Minhas comunidades", e ao entrar ele cai em "Peguei emprestado". O nome mostrado é "Empréstimos de <usuário do dono>" quando a comunidade é o uso pessoal do dono, e o nome da comunidade nos demais casos.
- RN125 — **Convidado: quando perde o acesso.** O convidado perde o acesso a uma comunidade quando o dono desfaz a ligação (RN83), exclui o contato (RN54, RN83) ou a comunidade é desativada (RN96): no pedido seguinte recebe "Você não tem permissão para esta ação". Os dados dos empréstimos continuam do dono. Se a conta passa a ter participação Aprovada na comunidade, deixa de ser convidada e tem o acesso de membro (RN123).
- RN126 — **Criar conta em três modos.** Na tela de criar conta, o primeiro passo é escolher um de três modos: "Quero controlar meus empréstimos" (uso pessoal), "Recebi um código de convite" (convidado) e "Quero entrar numa comunidade" (a RN77, com a busca de comunidade). Os campos comuns (e-mail, nome de usuário, nome completo, apelido, CPF, senha e confirmação) seguem a RN02, a RN74, a RN77, a RN141 e a RN143. No modo do código de convite há também o campo "Código do convite", aceito como na RN84 (com ou sem hífen, em maiúsculas ou minúsculas). Nos modos de uso pessoal e de código, a conta é criada, o uso pessoal é criado (RN119) ou a conta já é ligada ao contato do convite (RN82, RN127), e o sistema **entra logo em seguida**, indo para o Início (uso pessoal) ou para "Peguei emprestado" (convite). No modo da comunidade vale a RN77: "Cadastro enviado. Aguarde a aprovação do administrador da comunidade <nome>." e a pessoa não entra. Mensagens: "Código de convite inválido ou expirado" (junto com os outros erros de preenchimento, e nada é salvo), "Escolha a comunidade" (só no modo da comunidade, que também recusa a escolha do uso pessoal) e "Muitas tentativas. Tente novamente mais tarde" (RN85, por endereço de rede, 429). Campos de outro modo são ignorados; um modo desconhecido dá "Dados inválidos".
- RN127 — **"Tenho um código" vale em qualquer comunidade.** O código de convite é achado sem a pessoa dizer a comunidade: o sistema o procura num índice de códigos e trabalha na comunidade do contato (D68). A conta usa o código sem estar em nenhuma comunidade, e passa a ser convidada nela (RN123); se já é membro aprovado dela, vira só a ligação e o acesso continua de membro. Mensagens e limite de tentativas são os da RN84 e da RN85, e o resultado mostra a comunidade (com o nome da RN124) e "Agora você vê o que pegou emprestado de <nome de usuário do dono>". O botão "Tenho um código" existe em "Peguei emprestado", em "Minhas comunidades" e na tela "Participar de uma comunidade". Depois de usar, a sessão é recarregada e a pessoa vai para a comunidade do contato (RN102).
- RN128 — **Sessão com uso pessoal e convidado.** Cada comunidade da sessão informa se é o uso pessoal e se a conta é convidada nela. Nos módulos, o convidado tem só "Peguei emprestado" (RN124), e o papel mostrado é "Convidado". A ordem é o uso pessoal, as comunidades por nome e, por último, as de convidado. Entrar: a conta com só o uso pessoal ou só acesso de convidado entra normalmente; "Seu cadastro ainda está aguardando aprovação" vale só quando não há nenhum outro acesso e há participação pendente (RN77).

**Entrada e sessão**

- RN74 — Toda conta tem um nome de usuário, escolhido no cadastro: pela plataforma (RN64) ou pelo visitante que cria a própria conta (RN77). É obrigatório, único sem diferenciar maiúsculas de minúsculas e tem de 3 a 30 caracteres, só com letras sem acento, números, ponto, hífen ou sublinhado. Erros: "Já existe uma conta com este nome de usuário" e "O nome de usuário deve ter de 3 a 30 caracteres: letras sem acento, números, ponto, hífen ou sublinhado".
- RN75 — Para entrar, a pessoa informa o e-mail ou o nome de usuário da conta, mais a senha. Maiúsculas e minúsculas no e-mail e no nome de usuário não fazem diferença.
- RN76 — A sessão termina após 60 minutos sem nenhuma ação no sistema. Cada ação que consulta ou altera dados (abrir uma lista, salvar, excluir etc.) recomeça a contagem de 60 minutos. Ao fim desse tempo, o sistema volta sozinho para a tela de entrar com a mensagem "Sua sessão expirou. Entre novamente", e qualquer pedido feito com a sessão vencida é recusado sem salvar nada.
- RN77 — *(Revista pelas comunidades; os três modos de criar conta estão na RN126, e esta regra vale para o modo "Quero entrar numa comunidade".)* Na tela de entrar, o visitante pode criar a própria conta: e-mail, nome de usuário (RN74), nome completo, apelido e CPF (RN141, RN143), senha, confirmação da senha e **Comunidade**, um campo de busca que mostra as comunidades ativas cujo nome contém o texto digitado, a partir de 3 letras (RN96). E-mail e senha seguem a RN02. A escolha "Sou dono"/"Peguei emprestado" e o código do convite saem da criação de conta (o código continua em "Tenho um código", RN84). Se a confirmação for diferente da senha, o sistema exibe "As senhas não conferem"; comunidade vazia, inexistente ou inativa: "Escolha a comunidade". Os erros de preenchimento aparecem juntos e nada é salvo; só sem eles o sistema confere e-mail e nome de usuário já usados (RN02, RN74). A conta nasce ativa, com **participação Pendente e papel Membro** (RN97); o visitante não escolhe o papel nem cria conta administradora; os campos de tipo e perfil não existem (enviá-los dá "Dados inválidos"); o código de convite só vale no modo "Recebi um código de convite" (RN126). Depois de criar, o sistema mostra "Cadastro enviado. Aguarde a aprovação do administrador da comunidade <nome>.", sem entrar automaticamente. **Entrar:** com ao menos uma participação Aprovada em comunidade ativa, a pessoa entra (RN102); só com participações Pendentes e sem nenhum outro acesso (nem uso pessoal, nem convidado, e sem ser da plataforma), "Seu cadastro ainda está aguardando aprovação" (401) e não entra; sem nenhuma participação ativa nem outro acesso e sem ser da plataforma, entra só na tela "Participar de uma comunidade" (RN103); o uso pessoal e o acesso de convidado contam como acesso e a pessoa entra (RN128); conta desativada: RN66.

**Convite e ligação do contato**

- RN81 — Na lista de contatos, o dono clica em "Gerar convite" e vê o código e a validade ("Vale até DD/MM/AAAA, para uma única vez."); o botão "Copiar código" copia só o código, para o dono mandar ao amigo. O código tem 8 caracteres, só letras maiúsculas e números, sem os que se confundem (0, O, 1, I e L), e é exibido no formato XXXX-XXXX. Vale por 7 dias a partir da geração e uma única vez. Enquanto vale, o convite aparece de novo ao abrir o contato ("Ver convite"). Gerar de novo troca o código: o anterior deixa de valer. Gerar convite e desfazer a ligação (RN83) seguem a permissão de editar contato.
- RN82 — Quando a pessoa usa o código (RN84), o contato do convite fica ligado à conta dela, e o convite deixa de valer. O contato ligado mostra a indicação "Usa o sistema" e o botão "Desfazer ligação", e não tem "Gerar convite": o pedido é recusado com "Este contato já usa o sistema. Desfaça a ligação para gerar outro convite". Um contato liga a no máximo uma conta; uma conta pode estar ligada a contatos de vários donos, mas a no máximo um contato de cada dono. A ligação vale para todo o histórico do contato, inclusive os empréstimos anteriores a ela.
- RN83 — O dono desfaz a ligação pelo botão "Desfazer ligação", com confirmação ("Desfazer a ligação de "<contato>" com a conta que usa o sistema? Essa conta deixará de ver os empréstimos deste contato, inclusive o histórico. Para ligar de novo, gere outro convite."). Desfeita a ligação, a conta deixa de ver todos os empréstimos daquele contato, em aberto e encerrados, e o convite pendente, se houver, é apagado. Excluir o contato (RN54) também desfaz a ligação, e os empréstimos dele somem da área "Peguei emprestado".
- RN84 — Quem pegou emprestado informa o código na área "Peguei emprestado", pelo botão "Tenho um código" (o código não é mais pedido na criação de conta, RN77), (o código vale em qualquer comunidade, RN127). O código é aceito com letras minúsculas, espaços e com ou sem o hífen. Ligada a conta, aparece "Agora você vê o que pegou emprestado de <nome de usuário do dono>." Mensagens: "Informe o código do convite" (vazio); "Código de convite inválido ou expirado" (mesma mensagem para código inexistente, vencido, já usado, trocado ou de contato com ligação desfeita, para não dar pistas); "Você não pode usar o convite de um contato seu"; "Sua conta já está ligada a um contato deste dono". Usar o código dentro da comunidade escolhida segue a permissão de cadastrar do módulo "Peguei emprestado"; o convidado e o uso pessoal podem usá-lo (RN124, RN127).
- RN85 — Depois de 10 códigos inválidos em 1 hora, a conta recebe "Muitas tentativas. Tente novamente mais tarde" a cada novo código, mesmo correto, até que a mais antiga dessas tentativas tenha mais de 1 hora. Só o código inválido ou expirado conta como tentativa.

**Área "Peguei emprestado"**

- RN86 — A área "Peguei emprestado" mostra os empréstimos dos contatos ligados à conta, de todos os donos da comunidade escolhida (RN107), em duas seções: "Em aberto", com um cartão por empréstimo vigente ou atrasado no estilo dos cartões da tela inicial (RN80) — foto do objeto (ou o ícone da categoria), nome do objeto, "de <nome de usuário do dono>", data limite com o prazo e a situação —, em ordem de data limite; e "Histórico", com os empréstimos encerrados (devolvidos e não devolvidos), do mais recente para o mais antigo. Sem nenhuma ligação, a área mostra "Você ainda não tem empréstimos ligados à sua conta. Peça ao dono o código do convite." e o botão "Tenho um código"; seção sem itens mostra "Nenhum empréstimo em aberto" ou "Nenhum empréstimo encerrado". O administrador (da comunidade ou da plataforma) vê sempre a área da conta escolhida (RN72), a própria por padrão; a área nunca junta contas.
- RN87 — Clicar num empréstimo abre o detalhe, só de leitura: objeto (com a foto atual e a observação do objeto, RN95), dono (nome de usuário e e-mail, para contato), data do empréstimo, data limite, renovações, situação e prazo, estados de conservação na saída e no retorno, data da devolução e dias de atraso, observação do empréstimo, justificativa da devolução solicitada pelo dono, motivo da não devolução e a foto da devolução (RN93), ao lado da foto do objeto. A única ação é "Informar devolução" (RN89). Prazos, situação e atraso usam o calendário de dias não úteis da conta do dono (RN25, RN57, RN78), igual ao que o dono vê.
- RN88 — Quem pegou emprestado não vê o nome que o dono deu ao contato, o telefone, o e-mail e a observação do contato, nem os outros objetos, contatos e empréstimos do dono. Empréstimo de contato não ligado à conta (de outra pessoa, com a ligação desfeita ou com o endereço digitado à mão) é tratado como inexistente, inclusive as fotos. Os empréstimos de dono com a conta desativada (RN66) continuam aparecendo, só para leitura.

**Devolução informada**

- RN89 — Em empréstimo em aberto (Vigente ou Atrasado) sem devolução informada pendente, quem pegou emprestado vê o botão "Informar devolução", que abre uma janela com: foto do objeto (obrigatória, com as regras e mensagens da RN79), data da devolução (vem com a data de hoje, RN22, e segue a RN34) e comentário (opcional, até 500 caracteres). Mensagens: "Anexe uma foto do objeto", "A data de devolução não pode ser futura", "A devolução não pode ser anterior ao empréstimo" e "O comentário deve ter até 500 caracteres", juntas, e, com os outros campos certos, as da foto (RN79); com erro, nada é salvo. Pedido para empréstimo encerrado é recusado com "Este empréstimo já foi encerrado"; com aviso pendente, com "A devolução deste empréstimo já foi informada". Depois de informar, o detalhe mostra "Devolução informada em DD/MM/AAAA — aguardando o dono", sem o botão. Informar a devolução segue a permissão de cadastrar do módulo "Peguei emprestado".
- RN90 — A devolução informada é um aviso e não encerra o empréstimo: a situação continua calculada como antes (Vigente ou Atrasado, RN27), com painel, filtros e bloqueios iguais, até o dono confirmar ou recusar. O dono vê o aviso no detalhe do empréstimo, na faixa "Devolução informada por <nome de usuário> em DD/MM/AAAA", com a data informada, o comentário e a foto, e a tag "Devolução informada" nos cartões da tela inicial e na lista de empréstimos. Com o aviso pendente, o dono ainda pode registrar a não devolução, renovar (se o empréstimo estiver ativo) ou excluir o empréstimo; o encerramento ou a exclusão descarta o aviso.
- RN91 — O botão "Confirmar devolução" abre a janela de registro da devolução (RN32–RN37) já preenchida: data da devolução = a informada, estado de conservação no retorno = o da saída, "Solicitada pelo dono" desmarcado. O dono pode mudar os campos; ao confirmar, valem as mesmas regras e mensagens da devolução, e a foto do aviso passa a ser a foto da devolução (se o dono anexar outra, vale a dele). Confirmação enviada sem data usa a data informada. Os dias de atraso (RN36) são contados até a data da devolução, e não até o dia da confirmação: a demora do dono em confirmar não gera atraso para quem devolveu.
- RN92 — O botão "Recusar aviso", com confirmação, descarta o aviso e a foto dele: o empréstimo continua em aberto, sem mudança. Quem pegou emprestado vê no detalhe "O dono não confirmou a devolução informada em DD/MM/AAAA" e pode informar a devolução de novo (RN89). Confirmar e recusar seguem a permissão de registrar devolução (RN68).
- RN93 — Ao registrar a devolução (RN32–RN37), mesmo sem aviso — por exemplo, de contato que não usa o sistema —, o dono pode anexar uma foto da devolução, opcional, com as regras e mensagens da RN79. A foto da devolução aparece, ao lado da foto do objeto, no detalhe do empréstimo e no histórico do objeto (RN51), para o dono, e no detalhe do empréstimo, para quem pegou emprestado (RN87). Ela fica guardada com o empréstimo, mesmo cancelado (RN60), e é excluída junto com o objeto (RN56).

**Avisos e menu pelo WhatsApp**

- RN129 — **Consentimento.** A conta tem telefone opcional e a escolha "Quero receber avisos pelo WhatsApp", **desmarcada** por padrão: só recebe avisos com telefone e a escolha marcada (RN130). O contato tem a escolha "A pessoa concordou em receber avisos pelo WhatsApp", no cadastro e na edição do contato, **desmarcada** no contato novo (RN152; até 22/12/2026 vinha marcada; editar sem enviar a escolha a mantém); contato sem telefone não recebe nada. Contato ligado a uma conta (RN82) usa o telefone e a escolha **da conta**, nunca o telefone do contato, e a janela do contato informa "Este contato usa o sistema: os avisos vão para o telefone da conta dele, se ele os ligou em Minha conta.". Em todos os casos, número descadastrado (RN132) não recebe nada.
- RN130 — **Telefone da conta ("Minha conta").** A tela "Minha conta" abre pelo cartão da conta no rodapé do menu, para qualquer conta (inclusive o convidado e a conta sem comunidade), e mostra o nome de usuário, o e-mail, o campo "Telefone (WhatsApp)" (com DDD; em branco = sem telefone) e a caixa "Quero receber avisos pelo WhatsApp"; "Salvar" grava e mostra "Dados salvos". Só telefone brasileiro: os caracteres da RN12 (dígitos, espaços, parênteses, "+" e "-") e, depois de normalizado (RN131), 55 + DDD + 8 ou 9 dígitos; senão "Telefone inválido". Avisos marcados sem telefone: "Informe o telefone para receber avisos pelo WhatsApp". Os dois erros aparecem juntos e nada é salvo. Apagar o telefone desliga os avisos. O telefone é **único entre as contas**, comparado com e sem o 9º dígito, para o menu saber quem escreve: "Este telefone já está em uso por outra conta" (409). O telefone do contato continua com a RN12 e pode se repetir entre contatos de donos diferentes.
- RN131 — **Normalização e 9º dígito.** Telefones são gravados e comparados só com os dígitos, com o DDI 55 acrescentado quando vêm com 10 ou 11 dígitos (ex.: "(11) 98765-4321" vira 5511987654321). Como o WhatsApp às vezes identifica celulares brasileiros sem o 9º dígito, toda comparação (quem escreve, telefone único da conta, descadastro, conversa do simulador) aceita o número com e sem ele: 5511987654321 e 551187654321 são o mesmo telefone. Na tela o telefone aparece formatado.
- RN132 — **SAIR e VOLTAR.** Quem responde **SAIR** descadastra o número: nada mais é enviado a ele, aviso ou resposta do menu, seja qual for a escolha da conta ou dos contatos com esse telefone. Resposta: "Pronto: este número não vai mais receber avisos do Empresta Aí. Para voltar a receber, responda VOLTAR." (SAIR repetido confirma de novo). O descadastro é do **telefone**, não do contato: na janela do contato com esse número, o dono vê "Este contato pediu para não receber avisos", com a caixa "A pessoa concordou em receber avisos pelo WhatsApp" desmarcada e desabilitada, e não consegue religar. Só **VOLTAR**, enviado pelo próprio número, tira o descadastro: "Pronto: este número voltou a receber avisos do Empresta Aí. Para parar, responda SAIR."; se o número é de uma conta com os avisos desligados, a resposta acrescenta, na linha seguinte, "Para receber os avisos da sua conta, ligue "Quero receber avisos pelo WhatsApp" em Minha conta.". VOLTAR não muda a escolha da conta nem a do contato.
- RN133 — **Quando há aviso e para quem.** "Quem pegou" recebe conforme a RN129; "o dono" e "quem pediu" recebem se a conta tem telefone e avisos ligados.
  - Empréstimo registrado (HU08): quem pegou e o dono.
  - Renovação (HU09): quem pegou.
  - Devolução informada por quem pegou (HU24): o dono.
  - Devolução registrada ou confirmada pelo dono (HU10, HU25): quem pegou.
  - Empréstimo cancelado (HU17): quem pegou.
  - Pedido "Quero pegar" feito (HU32): o dono do objeto.
  - Pedido aprovado ou recusado (HU33): quem pediu.

  **Não** geram aviso: o registro de não devolução (assunto delicado), a recusa do aviso de devolução, a edição da observação, o cancelamento do pedido por quem pediu, as ações recusadas (nada é salvo, nada é avisado, RN138).

  Além dos avisos das ações, o sistema gera sozinho os lembretes de prazo próximo e de atraso, para os mesmos destinatários e com o mesmo consentimento (RN145–RN147).
- RN134 — **Textos dos avisos.** Datas em DD/MM/AAAA; <dono> e <quem pediu> são nomes de usuário; <contato> é o nome que o dono deu ao contato (só o dono o recebe, RN88). Toda mensagem termina com uma linha em branco e "Responda MENU para ver as opções.". Os links seguem a RN137.
  - Registrado, para quem pegou: "<dono> registrou no Empresta Aí que te emprestou <objeto>. Devolver até <data limite>." e, se o contato está ligado a uma conta, "Veja: <link de Peguei emprestado do empréstimo>".
  - Registrado, para o dono: "Empréstimo registrado: <objeto> com <contato>, até <data limite>." e "Veja: <link do empréstimo>".
  - Renovação: "<dono> renovou o empréstimo de <objeto>. Nova data limite: <data limite>." (com o "Veja:" de Peguei emprestado, se ligado).
  - Devolução informada: "<contato> informou que devolveu <objeto>. Confirme em <link do empréstimo>."
  - Devolução registrada ou confirmada: "Devolução de <objeto> confirmada. Obrigado!"
  - Cancelamento: "O empréstimo de <objeto> foi cancelado por <dono>."
  - Pedido feito: "<quem pediu> quer pegar <objeto> por <N dias>." ("1 dia" no singular), depois, se houver recado, a linha `Recado: "<recado>"`, e "Veja: <link do objeto>".
  - Pedido aprovado (o empréstimo nasce na aprovação, RN117): só esta mensagem a quem pediu, no lugar do "Empréstimo registrado" a quem pegou: "Seu pedido para pegar <objeto> foi aprovado por <dono>. O empréstimo começa hoje: devolver até DD/MM/AAAA." ("começa em DD/MM/AAAA" se a data não for hoje) e "Veja: <link do empréstimo em Peguei emprestado>"; o dono recebe o "Empréstimo registrado" de sempre.
  - Pedido recusado: "Seu pedido para pegar <objeto> foi recusado por <dono>." e "Veja: <link de Explorar comunidade>".
- RN135 — **Quem recebe resposta: só números cadastrados e só palavras-chave.** O sistema responde só a números cadastrados (telefone de uma conta ativa ou de um contato de qualquer dono, comparado com e sem o 9º dígito, RN131) e só quando a mensagem, sem os espaços das pontas e sem diferenciar maiúsculas, é exatamente uma palavra-chave: **MENU**, **1**, **2**, **3**, **4**, **SAIR** ou **VOLTAR**. Qualquer outra mensagem, ou de número desconhecido, é **ignorada**: sem resposta e nada gravado (só o identificador da mensagem, RN153), para o número ligado ao sistema continuar livre para as conversas comuns. Também são ignoradas as mensagens enviadas pelo próprio número ligado, as de grupos, status e canais e as que não são texto (foto, áudio). Quando o WhatsApp identifica o remetente por um código interno (`@lid`) em vez do telefone, o sistema pede o número ao WAHA e segue com ele; sem número, a mensagem é ignorada. O código do chat não é guardado (RN151). A palavra-chave aceita é guardada como mensagem recebida. Número descadastrado (RN132) só recebe resposta a SAIR e VOLTAR. Número de conta vale como conta, mesmo que também seja telefone de contato.
- RN136 — **Menu.** MENU responde:

  ```
  Empresta Aí 👋 O que você quer fazer?
  1 - Quero emprestar
  2 - Quero pegar emprestado
  3 - Quero reservar
  4 - Quero devolver
  ```

  As opções 1 a 4 respondem direto, sem precisar mandar MENU antes; cada resposta começa com o título da opção (ex.: "1 - Quero emprestar") e termina como na RN134. Cada entrada aparece com o nome da sessão (RN128), e cada contagem ou lista usa só o que a conta veria nas telas (papel, módulos, participação Aprovada em comunidade ativa, RN99, RN124).
  - **1:** para cada entrada em que a conta consulta objetos (uso pessoal e comunidades, não as de convidado): "<entrada>: N objetos disponíveis para emprestar." ("nenhum objeto disponível", "1 objeto disponível"), "Emprestei: <link>" e "Meus objetos: <link>", e no fim "Para registrar, use Novo empréstimo na tela Emprestei.". Sem nenhuma: "Você ainda não tem onde emprestar. Entre no Empresta Aí e comece o uso pessoal ou participe de uma comunidade."
  - **2:** para cada comunidade (não o uso pessoal nem as de convidado): "<comunidade>: N objetos disponíveis de outros membros." e "Veja: <link de Explorar comunidade>", e no fim "Em Explorar comunidade, escolha o objeto e toque em Quero pegar.". Sem nenhuma: "Você ainda não participa de nenhuma comunidade. Entre no Empresta Aí e peça para participar de uma."
  - **3:** "Para reservar um objeto que está emprestado, toque em Quero pegar em Explorar comunidade. O dono decide se aceita." e, para cada comunidade, "<comunidade> — seus pedidos pendentes:" com "- <objeto>, de <dono>" em cada linha, ou "<comunidade>: nenhum pedido pendente.", e "Veja: <link de Explorar comunidade>". Sem nenhuma comunidade, a frase de sem comunidade da opção 2.
  - **4:** "Você está com:" e, por data limite, cada empréstimo em aberto dos contatos ligados à conta (em todas as entradas em que ela consulta "Peguei emprestado", inclusive como convidada): "- <objeto>, de <dono>, devolver até <data limite>" com o link do detalhe em "Peguei emprestado" na linha de baixo; no fim, "Abra o link para informar a devolução.". Nada em aberto: "Você não tem nada emprestado em aberto no Empresta Aí."
  - **Número só de contato** (sem conta), com empréstimo em aberto: para MENU e 1 a 4, a resposta lista o que esse telefone pegou emprestado e ainda não foi devolvido nem cancelado, de todos os contatos com o telefone (com ou sem o 9º dígito), agrupado por comunidade (ordem pelo nome; o uso pessoal aparece como "Empréstimos de <dono>"; comunidade desativada fica de fora) e, dentro dela, pela data limite: "Empresta Aí — o que você pegou emprestado:", um bloco "<comunidade>:" com uma linha "- <objeto>, de <dono>, devolver até <data limite>" por empréstimo, e no fim "Para devolver ou combinar o prazo, fale com quem emprestou." / "Para cadastrar e emprestar seus próprios objetos, crie sua conta em <endereço do sistema>/criar-conta." / "Para não receber mais avisos, responda SAIR." Sem links, porque sem conta não há login; nenhum empréstimo de outro contato aparece (D79).
  - **Número só de contato** (sem conta), sem nada em aberto: para MENU e 1 a 4, a mensagem explica que o menu é para quem tem conta e quer cadastrar, emprestar, pedir e reservar objetos: "O menu do Empresta Aí é para quem tem conta: com ela você cadastra e empresta seus objetos, pede emprestado e reserva o que outras pessoas oferecem." / "Você continua recebendo aqui os avisos dos empréstimos registrados para você." / "Se quiser usar, crie sua conta em <endereço do sistema>/criar-conta e informe este telefone em Minha conta." / "Para não receber mais avisos, responda SAIR." (uma frase por linha); SAIR e VOLTAR valem normalmente.
- RN137 — **Links das mensagens.** Todo link é o endereço do sistema, o caminho da tela e `?comunidade=<identificador da comunidade>`. Ao abrir, se a conta tem acesso a essa comunidade, o sistema passa a trabalhar nela (como na troca do seletor, RN102) antes de carregar a tela; se não tem, ignora o parâmetro e abre a tela na comunidade atual, com as regras de acesso de sempre. Sem sessão, a tela de entrar guarda o caminho pedido e, depois de entrar, volta para ele (com a troca de comunidade).
- RN138 — **Fila de envio.** *(Revista em 22/12/2026.)* Avisos, lembretes e respostas entram numa fila **na mesma gravação da ação** (ou do registro do lembrete, RN147): se a ação é recusada ou falha, nada é enfileirado. O envio acontece depois, em segundo plano, e nunca atrasa, impede ou mostra erro na ação feita na tela. As mensagens saem **uma por vez**, na ordem em que foram criadas, com as travas da RN148. Cada mensagem tem até **3 tentativas**, gastas só quando o canal está no ar e o WAHA responde com erro (ex.: "WAHA respondeu 500"): a próxima tentativa espera **30 segundos** (depois da 1ª) e **2 minutos** (depois da 2ª); a 3ª falha deixa a mensagem "Falhou", com o erro guardado, sem novas tentativas. Falha que não adianta repetir fica "Falhou" na hora: destino fora da lista de permitidos (RN148), número sem WhatsApp e mensagem para o próprio número ligado ao WAHA ("destino é o número conectado", D75). Com o canal fora do ar — sessão diferente de conectada ou o WAHA sem resposta (RN149) —, pausado por bloqueio do WhatsApp ou no limite por número (RN148), nada sai: as mensagens esperam como "Pendente", **sem gastar tentativa**, e saem quando o canal volta.
- RN139 — **Modos do WhatsApp e simulador.** O servidor escolhe um modo: **desligado** (padrão, e sempre nos testes automáticos: nada é enfileirado nem respondido), **simulador** (as mensagens ficam só no banco e a tela do simulador as mostra; nada sai da máquina) ou **waha** (envio e recebimento por um número real ligado ao WAHA por QR code, com as travas da RN148; as mensagens recebidas chegam assinadas com HMAC, e pedido sem assinatura válida é recusado com "Assinatura inválida"). O **simulador** é a tela `/simulador`, aberta sem login (ferramenta local de demonstração), com a faixa "Simulador — nenhuma mensagem real é enviada" e dois aparelhos lado a lado; cada um escolhe um dos telefones cadastrados (contas e contatos), mostra a conversa em balões, com atalhos para as palavras-chave e campo para escrever, e se atualiza sozinho. A mensagem escrita passa pelas mesmas regras das RN135 e RN136. Fora do modo simulador, a tela mostra "Simulador desligado. Use WHATSAPP_MODO=simulador no backend.".

**Senha da própria conta**

- RN140 — **Alterar a própria senha.** Qualquer conta conectada (membro, administrador, convidado, uso pessoal ou sem comunidade) troca a própria senha em "Minha conta", no cartão "Alterar senha", com os campos "Senha atual", "Nova senha" e "Confirme a nova senha". A nova senha segue a RN02 (de 8 a 72 caracteres). Mensagens, todas juntas e na ordem do formulário: "Informe a senha atual" ou "Senha atual incorreta"; "A senha deve ter pelo menos 8 caracteres" ou "A senha deve ter no máximo 72 caracteres"; "As senhas não conferem"; "A nova senha deve ser diferente da atual" (só quando a senha atual confere). Com qualquer erro, nada muda. Trocada a senha, todas as **outras** sessões da conta acabam (como no "Sair", HU01), e a sessão de quem trocou **continua**; a tela mostra "Senha alterada. As outras sessões abertas da sua conta foram encerradas." e limpa os campos. A redefinição pela plataforma (RN64) continua como está e encerra todas as sessões.

**Dados pessoais da conta**

- RN141 — **Nome completo e apelido.** Toda conta criada pelo visitante, nos três modos (RN126), informa o **nome completo**, de 3 a 100 caracteres depois de tirar os espaços das pontas ("Informe o nome completo"; "O nome completo deve ter entre 3 e 100 caracteres"), e pode informar um **apelido**, de até 30 caracteres ("O apelido deve ter até 30 caracteres"; vazio = sem apelido). No formulário, os campos vêm depois do nome de usuário, e os erros aparecem junto com os outros, na ordem do formulário. Em "Minha conta", no cartão "Dados pessoais", a própria conta altera o nome completo (não dá para apagá-lo: "Informe o nome completo"), o apelido e o CPF (RN143); o nome de usuário e o e-mail não mudam ali. As contas criadas antes desta regra, e as cadastradas pela plataforma (RN64), ficam sem nome completo até a pessoa preencher. **Apelido efetivo**: o apelido ou, sem ele, a primeira palavra do nome completo.
- RN142 — **Nome do contato ligado.** Quando o contato está ligado a uma conta (RN82) que tem nome completo, tudo o que o dono vê mostra, como nome do contato, o **apelido efetivo** da conta: a lista e o detalhe de contatos, os empréstimos, o Início e o painel, o histórico do objeto, o status "Emprestado para …", a escolha do contato no novo empréstimo, as confirmações e os avisos do WhatsApp para o dono; o detalhe do contato e o do empréstimo mostram também o **nome completo** e o nome digitado pelo dono como "cadastrado como …". O nome digitado pelo dono continua guardado, é o que ele edita no contato e volta a valer quando a ligação é desfeita ou a conta não tem nome completo. As listas ordenam pelo nome mostrado. Nenhum outro dado da conta (e-mail, telefone, CPF) aparece para o dono, e o e-mail, o telefone e a observação do contato continuam os que o dono cadastrou. Contato não ligado não muda. Quem pegou emprestado continua sem ver o nome que o dono deu ao contato (RN88).
- RN143 — **CPF.** Opcional ao criar a conta e em "Minha conta" (pode ser apagado). Aceito com ou sem pontuação e guardado só com os 11 dígitos; os dígitos verificadores são conferidos e CPF com todos os dígitos iguais é inválido ("CPF inválido"). Um CPF pertence a uma conta só: "Este CPF já está em uso por outra conta" (ao criar a conta, junto com o e-mail e o nome de usuário já usados). Só a própria conta vê o CPF: na tela, mascarado (`***.456.789-**`), e inteiro só no campo, ao editar. Nunca aparece para o dono de um contato, para o administrador da comunidade, para a plataforma nem nas mensagens do WhatsApp. Por enquanto, o CPF não tem outro uso: a ligação do contato à conta continua pelo código de convite (RN81).
- RN144 — **Empréstimo pelo pedido.** Ao tocar em "Aprovar", o dono (ou o administrador, na conta escolhida, RN72) vê a confirmação "Aprovar e emprestar — <objeto>", com o prazo em dias (padrão: os dias do pedido; obrigatório no pedido antigo, sem dias) e a data limite mostrada enquanto o prazo é digitado (RN23), e confirma com "Aprovar e emprestar". Valem todas as regras do empréstimo (RN05, RN13–RN21, RN73), com as mesmas mensagens (ex.: "Este objeto não está disponível para empréstimo"). O contato é o do dono, nesta comunidade, já ligado à conta de quem pediu; se não existir, o sistema o cria ligado a ela (RN82), com o apelido efetivo da conta como nome (RN141; sem nome completo, o nome de usuário) e sem telefone nem e-mail (os dados da conta não passam ao dono, RN142), e quem pediu passa a ver o empréstimo em "Peguei emprestado" sem código de convite. Recusas, nesta ordem: pedido de outra conta ou comunidade — "Pedido não encontrado"; pedido já respondido — "Este pedido já foi respondido"; quem pediu não está mais Aprovado na comunidade — "Quem pediu não participa mais da comunidade" (409); depois as do empréstimo (422). Se qualquer regra recusar, nada é gravado, nem o contato, e o pedido continua Pendente. Depois de aprovado, o pedido mostra "Empréstimo registrado" com "Ver empréstimo" ao dono e "Emprestado para você" a quem pediu. **Registrar depois:** um pedido Aprovado sem empréstimo (aprovado antes desta regra, ou cujo empréstimo foi cancelado, RN60) mostra "Registrar empréstimo", com data, prazo e observação, e as mesmas regras; quem pediu vê "Aprovado — combine a retirada com <dono>". Pedido com empréstimo não cancelado: "Este pedido já virou empréstimo"; outra situação: "Só um pedido aprovado pode virar empréstimo".

**Lembretes, travas e dados do canal do WhatsApp**

- RN145 — **Lembrete de prazo próximo.** Quando um empréstimo em aberto entra no prazo próximo (RN45: a partir de 2 dias antes da data limite, até o vencimento efetivo, RN26), o sistema gera, uma vez só (RN147), um lembrete para **quem pegou** e outro para **o dono**, com os mesmos destinatários, consentimento e descadastro dos avisos (RN129, RN132, RN133, RN152). Não gera para o empréstimo registrado no mesmo dia (o aviso do registro já trouxe a data limite; o lembrete sai no dia seguinte, se o empréstimo ainda estiver no prazo próximo), nem para empréstimo encerrado ou cancelado. A renovação muda a data limite e permite um novo lembrete para a nova data. Textos, com o final da RN134 e <prazo> igual ao do painel (RN46: "vence em 2 dias", "vence amanhã" ou "vence hoje"):
  - Para quem pegou: "Lembrete: <objeto>, que <dono> te emprestou, <prazo> (<data limite>)." e, se o contato está ligado a uma conta, "Veja: <link de Peguei emprestado do empréstimo>".
  - Para o dono: "Lembrete: o empréstimo de <objeto> para <contato> <prazo> (<data limite>)." e "Veja: <link do empréstimo>".
  - Na tolerância (RN28), a frase muda: "Lembrete: <objeto>, que <dono> te emprestou, venceu em <data limite>; dá para devolver sem atraso até <vencimento efetivo>." para quem pegou e "Lembrete: o empréstimo de <objeto> para <contato> venceu em <data limite>; dá para devolver sem atraso até <vencimento efetivo>." para o dono, com os mesmos links.
- RN146 — **Aviso de atraso.** Enquanto o empréstimo está Atrasado (RN27), o sistema gera avisos de atraso para quem pegou e para o dono (mesmos destinatários da RN145) no **1º, no 4º e no 7º dia de atraso** (N da RN28), **no máximo 3** por empréstimo e data limite. Cada aviso só sai dentro da faixa dele: do 1º ao 3º dia para o 1º aviso, do 4º ao 6º para o 2º e do 7º ao 9º para o 3º. Se um dia passou sem a rotina rodar, a passada seguinte gera o aviso da faixa do dia atual, uma vez (ex.: API desligada no 1º dia → o 1º aviso sai no 2º dia, com "atrasado há 2 dias"; nada gerado até o 5º dia → sai o 2º, e o 1º não é mandado depois). Depois do 9º dia nenhum aviso de atraso é gerado, mesmo que algum tenha sido perdido; o atraso continua no painel (RN48). Os avisos param sozinhos quando o empréstimo é encerrado (devolução ou não devolução) ou cancelado; a devolução informada ainda não confirmada não para (RN90). Textos, com o final da RN134 e <N dias> com "1 dia" no singular:
  - Para quem pegou: "<objeto>, que <dono> te emprestou, está atrasado há <N dias>. Combine a devolução com <dono>." e, se ligado, "Veja: <link de Peguei emprestado do empréstimo>".
  - Para o dono: "<objeto> com <contato> está atrasado há <N dias>." e "Veja: <link do empréstimo>".
- RN147 — **Janela de horário e sem repetição.** Os lembretes (RN145, RN146) são gerados por uma rotina que roda dentro da API, nas comunidades ativas, logo que ela sobe e depois a cada 10 minutos (D86), só das **9:00 às 19:59 no horário de Brasília** (RN22); fora dessa janela nada é gerado, e o que for devido sai na primeira passada depois das 9h (se a API estava desligada às 9h, na primeira passada depois que ela volta, ainda dentro da janela). Cada lembrete é gerado **uma única vez** por empréstimo, tipo (prazo próximo ou atraso), data limite e número (1 no prazo próximo; 1 a 3 no atraso): o registro do lembrete e as mensagens na fila são gravados juntos, e duas passadas, mesmo ao mesmo tempo, não geram o mesmo lembrete. O lembrete conta como gerado mesmo quando ninguém o recebe (sem consentimento, sem telefone ou com SAIR) e não é mandado depois se o consentimento for ligado mais tarde. A rotina recebe o momento atual como entrada, nunca lido do relógio dentro da regra (seção 10). No modo desligado (RN139) nada é gerado. A janela vale para gerar: o lembrete gerado sai pela fila (RN138), normalmente em poucos segundos.
- RN148 — **Travas de envio.** Só no modo waha (no simulador nenhuma delas se aplica, porque nada sai da máquina), para não parecer disparo em massa e diminuir o risco de bloqueio do número:
  - **Destinos permitidos:** só sai mensagem para os números da configuração `WHATSAPP_DESTINOS_PERMITIDOS` do servidor (separados por vírgula e comparados com e sem o 9º dígito, RN131; `*` libera todos). Vazia ou ausente, nenhum número é liberado. Destino fora da lista: "Falhou" na hora, com o erro "destino fora da lista de permitidos".
  - **Uma por vez, com intervalo:** no mínimo **5 segundos** entre dois envios.
  - **"Digitando...":** antes de cada mensagem, a conversa mostra "digitando..." por **1 a 3 segundos** (tempo sorteado); se isso falhar, a mensagem sai assim mesmo.
  - **Limite por número:** no máximo **10 mensagens enviadas para o mesmo número em uma hora**; a seguinte continua "Pendente" e volta a ser tentada **10 minutos** depois, sem gastar tentativa.
  - **Bloqueio do WhatsApp:** se o WAHA responde 429 ou com os erros **463** (envio para contatos novos bloqueado por um tempo) ou **475** (limite de mensagens atingido), os envios param por **30 minutos**; a mensagem continua "Pendente" sem gastar tentativa, com o erro "WAHA respondeu 429" ou "WhatsApp bloqueou o envio (463)" (ou "(475)") guardado, e o canal aparece como pausado (RN149).
  - **Consulta da sessão:** antes de enviar, o servidor pergunta ao WAHA a situação da sessão (RN149).
  - **Sem telefone no log (em todos os modos):** um filtro troca telefones e códigos de chat por "[telefone]" e "[chat]" em todas as linhas de log da API, do servidor web e do cliente HTTP (este só registra avisos e erros); os erros guardados na mensagem são genéricos (ex.: "WAHA respondeu 500").
- RN149 — **Canal fora do ar.** No modo waha, o servidor acompanha a sessão do WAHA: consulta a situação antes de enviar e recebe as mudanças pelo próprio WAHA (evento `session.status` do webhook, RN153). Sessão diferente de conectada (`WORKING`) — parada, com falha ou esperando a leitura do QR code — ou o WAHA sem resposta (contêiner parado, sem rede, ou a consulta sem a situação, gravada como "INDISPONIVEL") é **canal fora do ar**: nada é enviado, as mensagens esperam como "Pendente", sem gastar tentativa, e saem quando a sessão volta; nenhum aviso se perde em silêncio. Situação ainda não consultada conta como no ar. Em "Minha conta", na seção "Avisos pelo WhatsApp", qualquer conta vê uma nota conforme o canal: fora do ar → "Os avisos pelo WhatsApp estão fora do ar no momento. As mensagens ficam guardadas e saem quando o canal voltar."; pausado (RN148) → "Os envios pelo WhatsApp estão pausados por alguns minutos para evitar bloqueio."; modo desligado → "Os avisos pelo WhatsApp não estão ligados neste servidor."; no ar (e no simulador) → nenhuma nota.
- RN150 — **Avisos visíveis no sistema.** Em "Minha conta", a lista "Últimos avisos para o seu número" mostra as **20** mensagens mais recentes que o sistema enviou ou vai enviar para o telefone da conta (com e sem o 9º dígito), da mais nova para a mais antiga: data e hora, a primeira linha do texto e a etiqueta "Enviada", "Aguardando" (Pendente) ou "Não entregue" (Falhou, com o erro ao passar o mouse e para o leitor de tela); conta sem telefone ou sem nenhuma mensagem: "Nenhum aviso ainda.". No detalhe do empréstimo, quem o vê como dono (ou o administrador, na conta escolhida, RN72) vê o cartão "Avisos pelo WhatsApp" com até **50** mensagens daquele empréstimo (avisos e lembretes), mais novas primeiro: data e hora, para quem ("Você" para o dono, "Quem pegou" para quem pegou), a primeira linha do texto e a mesma etiqueta; sem nenhuma mensagem, o cartão não aparece. Empréstimo de outra conta ou comunidade: "Empréstimo não encontrado". Nenhuma das duas listas mostra telefone. "Enviada" quer dizer que o WAHA aceitou a mensagem, não que ela foi lida (D88).
- RN151 — **Dados do canal e retenção.** O canal guarda só o necessário: o telefone normalizado e o texto de cada mensagem, com o empréstimo e o papel de quem recebe (para enviar, mostrar os avisos, RN150, e evitar repetição), o descadastro (RN132), o registro dos lembretes gerados (só identificadores e datas, RN147), a situação do canal (RN149) e o identificador das mensagens recebidas (RN153). O código do chat (`chatId`) não é guardado: ele é perguntado ao WAHA a cada envio. **Finalidade:** entregar os avisos, mostrar o que foi enviado e não repetir lembretes. **Prazo:** uma vez por hora, o sistema apaga as mensagens com mais de **90 dias** (menos as que ainda estão "Pendente"), os registros de lembrete com mais de 90 dias e os identificadores de mensagens recebidas com mais de **7 dias**. **Como parar e remover:** quem recebe responde SAIR (RN132) ou, se tem conta, desliga os avisos ou apaga o telefone em "Minha conta" (RN130); o dono desmarca o consentimento, apaga o telefone ou exclui o contato (RN54), e o espelho do telefone do contato some junto (D76). As mensagens já enviadas saem pelo prazo de 90 dias; o descadastro fica guardado enquanto valer, porque é ele que garante o SAIR.
- RN152 — **Consentimento do contato.** A caixa do contato se chama "A pessoa concordou em receber avisos pelo WhatsApp" e vem **desmarcada** no contato novo, com a ajuda "Pergunte antes de marcar. Ela pode parar quando quiser respondendo SAIR.": o dono só a marca depois de perguntar à pessoa. Contato criado sem a escolha também nasce desmarcado, inclusive o criado na aprovação de um pedido (RN144), que é ligado à conta e segue a escolha dela (RN129). Os contatos que já existiam mantêm a marcação que tinham. Avisos e lembretes seguem a mesma escolha, e o SAIR prevalece sobre ela (RN132).
- RN153 — **Mensagem recebida tratada uma vez só.** O WAHA pode reenviar a mesma mensagem recebida (por exemplo, quando a resposta demora). O sistema guarda o identificador de cada mensagem recebida (o `id` do WAHA, sem telefone nem texto), mesmo das que depois são ignoradas (RN135), e, se ele chega de novo, responde que recebeu, sem tratar nem responder de novo. O webhook também recebe a mudança da sessão (evento `session.status`), que só atualiza a situação do canal (RN149), sem responder nada. Nos dois casos vale a assinatura da RN139.

## 6. Histórias de usuário

Datas dos exemplos no calendário de 2026: 02/11 (segunda, feriado de Finados), 06/11 (sexta), 15/11 (domingo, feriado), 17/11 (terça), 19/11 (quinta), 20/11 (sexta, feriado da Consciência Negra), 23/11 (segunda).

### HU01 — Acessar o sistema

Como membro de uma comunidade, quero entrar com o e-mail ou o nome de usuário da minha conta, para que só eu veja meus objetos e os dados dos meus contatos, dentro da minha comunidade.
Regras relacionadas: RN01, RN02, RN03, RN04, RN63, RN64, RN66, RN74, RN75, RN76, RN77, RN97, RN99
Critérios de aceite:

- Cenário: entrar
  Dado que a plataforma cadastrou a conta "victor@exemplo.com", nome de usuário "victor", na comunidade "Condomínio Aurora" com papel Membro
  Quando entro com esse e-mail e a senha inicial
  Então vejo a tela inicial vazia da comunidade "Condomínio Aurora"
- Cenário: entrar com o nome de usuário
  Dado a mesma conta
  Quando entro com "Victor" e a senha inicial
  Então vejo a tela inicial
- Cenário: uso mantém a sessão
  Dado que entrei às 14:00 e abri a lista de objetos às 14:50
  Quando chega 15:10
  Então continuo conectado
- Cenário: sessão expirada por falta de uso
  Dado que minha última ação foi às 14:00
  Quando chega 15:00 sem nenhuma outra ação
  Então volto sozinho para a tela de entrar com a mensagem "Sua sessão expirou. Entre novamente"
- Cenário: criar a própria conta
  Dado que estou na tela de entrar
  Quando escolho "Criar conta" e informo "ana@exemplo.com", o nome de usuário "ana", a senha "senha-da-ana", a mesma senha na confirmação e a comunidade "Condomínio Aurora"
  Então vejo a mensagem "Cadastro enviado. Aguarde a aprovação do administrador da comunidade Condomínio Aurora." e não entro automaticamente
- Cenário: cadastro aguardando aprovação
  Dado que a conta "ana" só tem participação pendente
  Quando tento entrar com "ana" e a senha
  Então vejo a mensagem "Seu cadastro ainda está aguardando aprovação" e continuo na tela de entrar
- Cenário: entrar depois da aprovação
  Dado que o administrador da comunidade "Condomínio Aurora" aprovou o cadastro de "ana"
  Quando entro com "ana" e a senha
  Então vejo a tela inicial vazia da comunidade "Condomínio Aurora", e o menu tem também "Peguei emprestado"
- Cenário: confirmação diferente da senha
  Dado que estou criando uma conta
  Quando informo a senha "senha-da-ana" e a confirmação "senha-da-anna"
  Então vejo a mensagem "As senhas não conferem" e nada é salvo
- Cenário: nome de usuário já usado
  Dado que existe a conta com o nome de usuário "victor"
  Quando tento criar uma conta com o nome de usuário "Victor"
  Então vejo a mensagem "Já existe uma conta com este nome de usuário" e nada é salvo
- Cenário: conta desativada
  Dado que a plataforma desativou a conta "victor@exemplo.com"
  Quando tento entrar com o e-mail e a senha corretos
  Então vejo a mensagem "Conta desativada. Fale com o administrador do sistema" e continuo na tela de entrar
- Cenário: senha errada
  Dado que tenho uma conta
  Quando tento entrar com a senha errada
  Então vejo a mensagem "Usuário ou senha incorretos" e continuo na tela de entrar
- Cenário: sair
  Dado que estou logado
  Quando escolho "Sair"
  Então volto para a tela de entrar e não consigo ver meus dados sem entrar de novo
- Cenário: dados de outra conta e de outra comunidade
  Dado que outras pessoas têm conta no sistema, na minha e em outras comunidades, com seus próprios objetos
  Quando entro com a minha conta
  Então vejo apenas os meus objetos, contatos e empréstimos da comunidade em que estou trabalhando

### HU02 — Cadastrar objeto

Como dono, quero cadastrar um objeto, para poder emprestá-lo depois.
Regras relacionadas: RN06, RN07, RN08, RN10, RN79, RN95
Critérios de aceite:

- Cenário: cadastro válido
  Dado que estou na tela de novo objeto
  Quando informo o nome "The Last of Us Part II", a categoria "Video game" e o estado "Ótimo"
  Então o objeto aparece na lista com status "Disponível"
- Cenário: nome vazio
  Dado que estou na tela de novo objeto
  Quando tento salvar sem nome
  Então vejo a mensagem "Informe o nome do objeto" e nada é salvo
- Cenário: estado de conservação não informado
  Dado que estou na tela de novo objeto
  Quando tento salvar sem escolher o estado de conservação
  Então vejo a mensagem "Informe o estado de conservação" e nada é salvo
- Cenário: cadastro com foto
  Dado que estou na tela de novo objeto
  Quando informo os dados válidos, escolho uma foto JPEG de 3 MB tirada com o celular em pé e salvo
  Então o objeto é salvo e o detalhe dele mostra a foto em pé, com no máximo 1024 pixels no lado maior
- Cenário: arquivo que não é imagem
  Dado que estou na tela de novo objeto
  Quando escolho como foto um arquivo de texto renomeado para "foto.jpg"
  Então vejo a mensagem "A foto deve ser uma imagem JPEG, PNG ou WebP"
- Cenário: foto grande demais
  Dado que estou na tela de novo objeto
  Quando escolho uma foto de 8 MB
  Então vejo a mensagem "A foto deve ter até 5 MB"
- Cenário: cadastro com observação
  Dado que estou na tela de novo objeto
  Quando informo o nome "Furadeira Bosch", a categoria "Ferramentas", o estado "Bom" e a observação "220 V; acompanha maleta e 3 brocas"
  Então o detalhe do objeto mostra a observação "220 V; acompanha maleta e 3 brocas"
- Cenário: observação longa demais
  Dado que estou na tela de novo objeto
  Quando tento salvar sem nome e com uma observação de 501 caracteres
  Então vejo as mensagens "Informe o nome do objeto" e "A observação deve ter até 500 caracteres", e nada é salvo

### HU03 — Consultar objetos

Como dono, quero ver a lista dos meus objetos, para saber o que tenho e o que está emprestado.
Regras relacionadas: RN10
Critérios de aceite:

- Cenário: lista com status
  Dado que tenho o objeto "Dom Casmurro" emprestado, o objeto "Abbey Road" sem empréstimo e o objeto "FIFA 23" registrado como não devolvido
  Quando abro a lista de objetos
  Então vejo "Dom Casmurro" com status "Emprestado", "Abbey Road" com status "Disponível" e "FIFA 23" com status "Extraviado"
- Cenário: com quem está o objeto emprestado
  Dado que "Dom Casmurro" está emprestado a "Ana Souza" com data limite 17/11/2026
  Quando abro a lista de objetos
  Então vejo "Dom Casmurro" com "Emprestado — com Ana Souza até 17/11/2026"
- Cenário: objeto com empréstimo atrasado
  Dado que hoje é 19/11/2026 e "Dom Casmurro" está com "Ana Souza", com data limite terça 17/11/2026
  Quando abro a lista de objetos
  Então vejo "Emprestado — com Ana Souza até 17/11/2026 (atrasado)"
- Cenário: filtro por categoria
  Dado que tenho objetos das categorias "Livro" e "CD"
  Quando filtro pela categoria "Livro"
  Então vejo apenas os objetos da categoria "Livro"

### HU04 — Editar objeto

Como dono, quero editar os dados de um objeto, para mantê-los corretos, por exemplo quando o estado de conservação muda.
Regras relacionadas: RN06, RN07, RN08, RN19, RN79, RN95
Critérios de aceite:

- Cenário: alterar estado de conservação
  Dado que o objeto "Abbey Road" tem estado "Bom"
  Quando altero o estado para "Regular" e salvo
  Então o objeto passa a exibir estado "Regular"
- Cenário: edição não altera empréstimos já feitos
  Dado que "Dom Casmurro" foi emprestado com estado "Ótimo"
  Quando altero o estado do objeto para "Danificado"
  Então o empréstimo continua mostrando o estado de saída "Ótimo"
- Cenário: trocar a foto
  Dado que o objeto "Abbey Road" tem foto
  Quando escolho outra foto e salvo
  Então o detalhe do objeto e os cartões da tela inicial mostram a foto nova
- Cenário: remover a foto
  Dado que o objeto "Abbey Road" tem foto
  Quando clico em "Remover foto" e salvo
  Então o objeto fica sem foto, e os cartões mostram o ícone da categoria
- Cenário: editar e apagar a observação
  Dado que o objeto "Furadeira Bosch" tem a observação "220 V; acompanha maleta e 3 brocas"
  Quando apago a observação e salvo
  Então o detalhe do objeto fica sem observação

### HU05 — Excluir objeto

Como dono, quero excluir um objeto que não tenho mais, para manter o acervo atualizado.
Regras relacionadas: RN09, RN56
Critérios de aceite:

- Cenário: exclusão de objeto disponível
  Dado que o objeto "Abbey Road" está "Disponível"
  Quando escolho excluir e confirmo
  Então o objeto e o seu histórico deixam de aparecer
- Cenário: exclusão bloqueada por empréstimo em aberto
  Dado que o objeto "Dom Casmurro" está "Emprestado"
  Quando tento excluí-lo
  Então vejo a mensagem "Este objeto está emprestado e não pode ser excluído" e nada é excluído
- Cenário: exclusão de objeto extraviado
  Dado que o objeto "FIFA 23" está "Extraviado"
  Quando escolho excluir e confirmo
  Então o objeto deixa de aparecer na lista

### HU06 — Cadastrar contato

Como dono, quero cadastrar meus amigos como contatos, para registrar para quem empresto.
Regras relacionadas: RN12, RN81, RN82
Critérios de aceite:

- Cenário: cadastro válido
  Dado que estou na tela de novo contato
  Quando informo o nome "Ana Souza" e o telefone "(11) 98888-7777"
  Então o contato aparece na lista de contatos
- Cenário: nome vazio
  Dado que estou na tela de novo contato
  Quando tento salvar sem nome
  Então vejo a mensagem "Informe o nome do contato" e nada é salvo
- Cenário: e-mail inválido
  Dado que estou na tela de novo contato
  Quando informo o e-mail "ana@"
  Então vejo a mensagem "E-mail inválido" e nada é salvo
- Cenário: contato novo pode ser convidado
  Dado que acabei de cadastrar "Ana Souza"
  Quando abro a lista de contatos
  Então "Ana Souza" aparece sem a indicação "Usa o sistema" e com o botão "Gerar convite"
- Cenário: contato que usa o sistema
  Dado que "Ana Souza" usou o código do convite que gerei para ela
  Quando abro a lista de contatos
  Então "Ana Souza" aparece com a indicação "Usa o sistema" e o botão "Desfazer ligação", sem "Gerar convite"

### HU07 — Editar e excluir contato

Como dono, quero editar ou excluir um contato, para manter minha lista correta.
Regras relacionadas: RN11, RN12, RN54, RN55, RN82, RN83
Critérios de aceite:

- Cenário: editar telefone
  Dado que o contato "Ana Souza" existe
  Quando altero o telefone e salvo
  Então o contato passa a exibir o novo telefone
- Cenário: exclusão bloqueada
  Dado que "Ana Souza" está com um objeto emprestado
  Quando tento excluí-la
  Então vejo a mensagem "Este contato tem empréstimo em aberto e não pode ser excluído" e nada é excluído
- Cenário: exclusão permitida com histórico
  Dado que "Ana Souza" não tem empréstimo em aberto e já devolveu "Abbey Road"
  Quando escolho excluir e confirmo
  Então o contato deixa de aparecer na lista
  E o histórico de "Abbey Road" mostra esse empréstimo com o contato "Contato removido"
- Cenário: textos livres apagados na exclusão
  Dado que "Bruno Lima" não tem empréstimo em aberto e o empréstimo de "FIFA 23" com ele foi encerrado como não devolvido com o motivo "Bruno perdeu o jogo na mudança"
  Quando excluo "Bruno Lima" e confirmo
  Então o histórico de "FIFA 23" mostra o contato "Contato removido", a situação "Não devolvido" e o motivo "Texto removido junto com o contato"
  E as datas do empréstimo continuam visíveis
- Cenário: aviso na confirmação da exclusão
  Dado que "Bruno Lima" tem empréstimos encerrados
  Quando escolho excluir "Bruno Lima"
  Então a confirmação informa que observações, justificativas e motivos dos empréstimos dele serão apagados
- Cenário: editar contato ligado
  Dado que "Ana Souza" usa o sistema
  Quando altero o telefone dela e salvo
  Então ela continua com a indicação "Usa o sistema" e a conta dela continua vendo os empréstimos
- Cenário: excluir contato ligado
  Dado que "Ana Souza" usa o sistema, não tem empréstimo em aberto e já devolveu "Abbey Road"
  Quando excluo "Ana Souza" e confirmo
  Então a ligação é desfeita, e "Abbey Road" some do histórico na área "Peguei emprestado" da conta dela
  E o histórico de "Abbey Road" mostra esse empréstimo com o contato "Contato removido"

### HU08 — Registrar empréstimo

Como dono, quero registrar que emprestei um objeto a um contato, informando o prazo em dias, para saber até quando ele deve ser devolvido.
Regras relacionadas: RN05, RN13, RN14, RN15, RN16, RN17, RN18, RN19, RN20, RN21, RN22, RN23
Critérios de aceite:

- Cenário: empréstimo válido com data limite e dias faltantes
  Dado que o objeto "Dom Casmurro" está "Disponível" e hoje é 02/11/2026
  Quando escolho o objeto, o contato "Ana Souza" e informo o prazo de 15 dias
  Então vejo "Data limite: 17/11/2026 — faltam 15 dias" antes de salvar
  E, ao salvar, o objeto passa a ter status "Emprestado"
- Cenário: prazo longo
  Dado que estou na tela de novo empréstimo
  Quando informo o prazo de 400 dias
  Então o empréstimo é aceito e a data limite é calculada normalmente
- Cenário: prazo inválido
  Dado que estou na tela de novo empréstimo
  Quando informo o prazo de 0 dias
  Então vejo a mensagem "O prazo deve ser de pelo menos 1 dia" e nada é salvo
- Cenário: objeto já emprestado ou extraviado
  Dado que "Dom Casmurro" já tem empréstimo em aberto e "FIFA 23" está "Extraviado"
  Quando abro a tela de novo empréstimo
  Então nenhum dos dois aparece entre os objetos que posso escolher
- Cenário: contato com empréstimo atrasado
  Dado que "Bruno Lima" tem um empréstimo atrasado
  Quando escolho "Bruno Lima" na tela de novo empréstimo
  Então vejo a mensagem "Bruno Lima tem empréstimo atrasado e não pode receber novos empréstimos" e não consigo salvar
- Cenário: observação no empréstimo
  Dado que estou registrando um empréstimo
  Quando preencho a observação "Vou precisar de volta no dia 10 para uma viagem"
  Então a observação aparece no detalhe do empréstimo
- Cenário: data futura
  Dado que hoje é 02/11/2026
  Quando informo a data do empréstimo 05/11/2026
  Então vejo a mensagem "A data do empréstimo não pode ser futura" e nada é salvo
- Cenário: "hoje" no horário de Brasília
  Dado que o computador do dono está no fuso de Lisboa e lá já são 01:00 de 03/11/2026, mas em Brasília ainda são 22:00 de 02/11/2026
  Quando abro a tela de novo empréstimo
  Então a data do empréstimo vem preenchida com 02/11/2026
  E a data 03/11/2026 é recusada como futura
- Cenário: empréstimo retroativo já atrasado
  Dado que hoje é 02/11/2026
  Quando informo a data do empréstimo 10/10/2026 e o prazo de 10 dias
  Então o empréstimo é salvo com data limite 20/10/2026 (terça, seguida de dia útil)
  E já aparece como "Atrasado há 13 dias"
- Cenário: empréstimo retroativo sobreposto ao anterior
  Dado que "Dom Casmurro" foi emprestado a "Bruno Lima" de 01/09/2026 a 10/09/2026 e está "Disponível"
  Quando registro um empréstimo de "Dom Casmurro" para "Ana Souza" com data 05/09/2026
  Então vejo a mensagem "Este objeto só voltou em 10/09/2026. A data do empréstimo não pode ser anterior" e nada é salvo
- Cenário: empréstimo retroativo no mesmo dia da última devolução
  Dado que "Dom Casmurro" foi devolvido em 10/09/2026
  Quando registro um empréstimo de "Dom Casmurro" com data 10/09/2026
  Então o empréstimo é salvo

### HU09 — Renovar empréstimo

Como dono, quero renovar um empréstimo por mais alguns dias, para que o contato fique mais tempo com o objeto.
Regras relacionadas: RN29, RN30, RN31
Critérios de aceite:

- Cenário: renovação válida
  Dado que o empréstimo de "Dom Casmurro" tem data limite 17/11/2026
  Quando renovo por 10 dias
  Então a data limite passa a ser 27/11/2026
  E a renovação aparece no histórico do empréstimo
- Cenário: renovação na tolerância
  Dado que o empréstimo tem data limite sexta 06/11/2026 e hoje é sábado 07/11/2026
  Quando renovo por 7 dias
  Então a data limite passa a ser 13/11/2026
- Cenário: dias adicionais inválidos
  Dado que estou renovando um empréstimo ativo
  Quando informo 0 dias adicionais
  Então vejo a mensagem "Informe pelo menos 1 dia" e a data limite não muda
- Cenário: empréstimo atrasado
  Dado que o empréstimo de "FIFA 23" está atrasado
  Quando abro esse empréstimo
  Então a opção de renovar não está disponível e vejo "Empréstimos atrasados não podem ser renovados"
- Cenário: contato com outro empréstimo atrasado
  Dado que "Bruno Lima" tem o empréstimo de "FIFA 23" atrasado e o de "Abbey Road" ativo, com data limite 17/11/2026
  Quando renovo o empréstimo de "Abbey Road" por 10 dias
  Então a data limite de "Abbey Road" passa a ser 27/11/2026
  E o empréstimo de "FIFA 23" continua sem a opção de renovar
- Cenário: empréstimo encerrado
  Dado que o empréstimo de "Abbey Road" está "Devolvido"
  Quando abro esse empréstimo
  Então a opção de renovar não está disponível

### HU10 — Registrar devolução

Como dono, quero registrar a devolução de um objeto com a data e o estado em que ele voltou, para encerrar o empréstimo e saber se o objeto voltou bem.
Regras relacionadas: RN26, RN32, RN33, RN34, RN35, RN36, RN37, RN91, RN93
Critérios de aceite:

- Cenário: devolução no prazo
  Dado que o empréstimo de "Dom Casmurro" tem data limite 17/11/2026 e estado de saída "Ótimo"
  Quando registro a devolução em 15/11/2026 com estado "Bom"
  Então o empréstimo fica "Devolvido", sem atraso
  E o objeto volta a "Disponível" com estado de conservação "Bom"
- Cenário: devolução com atraso
  Dado que o empréstimo de "Dom Casmurro" tem data limite terça 17/11/2026
  Quando registro a devolução em 20/11/2026
  Então o empréstimo fica "Devolvido" e marcado "com atraso de 3 dias"
- Cenário: data limite na sexta, devolução na segunda
  Dado que o empréstimo tem data limite sexta 06/11/2026
  Quando registro a devolução em segunda 09/11/2026
  Então o empréstimo fica "Devolvido", sem atraso
- Cenário: feriado logo após a data limite
  Dado que o empréstimo tem data limite quinta 19/11/2026 e sexta 20/11/2026 é feriado nacional
  Quando registro a devolução em segunda 23/11/2026
  Então o empréstimo fica "Devolvido", sem atraso
- Cenário: devolução antecipada solicitada pelo dono
  Dado que o empréstimo tem data limite 17/11/2026 e hoje é 08/11/2026
  Quando registro a devolução, marco "Solicitada pelo dono" e escrevo "Precisei do livro para um trabalho"
  Então o empréstimo fica "Devolvido" com a justificativa registrada
- Cenário: devolução solicitada sem justificativa
  Dado que estou na tela de devolução e marquei "Solicitada pelo dono"
  Quando tento salvar sem justificativa
  Então vejo a mensagem "Informe a justificativa" e nada é salvo
- Cenário: estado no retorno não informado
  Dado que estou na tela de devolução
  Quando tento salvar sem escolher o estado de conservação no retorno
  Então vejo a mensagem "Informe o estado de conservação no retorno" e nada é salvo
- Cenário: data de devolução anterior ao empréstimo
  Dado que o empréstimo foi feito em 02/11/2026
  Quando informo a data de devolução 01/11/2026
  Então vejo a mensagem "A devolução não pode ser anterior ao empréstimo" e nada é salvo
- Cenário: devolução com foto, de contato que não usa o sistema
  Dado que "Bruno Lima" não usa o sistema e devolveu "Abbey Road"
  Quando registro a devolução e anexo uma foto JPEG do disco
  Então o empréstimo fica "Devolvido", e o detalhe do empréstimo e o histórico de "Abbey Road" mostram a foto da devolução ao lado da foto do objeto
- Cenário: devolução sem foto
  Dado que estou na tela de devolução
  Quando salvo sem anexar foto
  Então a devolução é registrada normalmente, sem foto da devolução
- Cenário: confirmar a devolução informada
  Dado que "Ana Souza", que usa o sistema, informou a devolução de "Dom Casmurro" em 16/11/2026, com foto
  Quando clico em "Confirmar devolução"
  Então a janela de devolução abre com a data 16/11/2026, o estado no retorno igual ao da saída e "Solicitada pelo dono" desmarcado
  E, ao confirmar, o empréstimo fica "Devolvido" em 16/11/2026, e a foto informada passa a ser a foto da devolução

### HU11 — Registrar perda ou não devolução

Como dono, quero registrar que um objeto foi perdido ou não será devolvido, informando a data em que deveria ter voltado e o motivo, para encerrar o empréstimo e manter o registro do que aconteceu.
Regras relacionadas: RN38, RN39, RN40, RN41
Critérios de aceite:

- Cenário: registro válido
  Dado que o empréstimo de "FIFA 23" para "Bruno Lima" tem data limite 10/11/2026
  Quando escolho "Registrar perda/não devolução", mantenho a data 10/11/2026 e informo o motivo "Bruno perdeu o jogo na mudança"
  Então o empréstimo fica "Não devolvido"
  E o objeto "FIFA 23" passa ao status "Extraviado"
- Cenário: motivo vazio
  Dado que estou na tela de registro de não devolução
  Quando tento salvar sem motivo
  Então vejo a mensagem "Informe o motivo" e nada é salvo
- Cenário: data anterior ao empréstimo
  Dado que o empréstimo foi feito em 02/11/2026
  Quando informo que o objeto deveria ter sido devolvido em 30/10/2026
  Então vejo a mensagem "A data não pode ser anterior ao empréstimo" e nada é salvo

### HU12 — Listar e filtrar empréstimos

Como dono, quero ver os meus empréstimos e filtrá-los por situação, para saber rapidamente o que está vigente, atrasado ou encerrado.
Regras relacionadas: RN23, RN27, RN28, RN42, RN43
Critérios de aceite:

- Cenário: lista padrão com data limite e dias faltantes
  Dado que hoje é 02/11/2026 e tenho um empréstimo vigente com data limite 17/11/2026, um atrasado e um devolvido
  Quando abro a lista de empréstimos
  Então vejo o vigente com "17/11/2026 — faltam 15 dias" e o atrasado com "Atrasado há N dias", e não vejo o devolvido
- Cenário: empréstimo em tolerância
  Dado que hoje é sábado 07/11/2026 e um empréstimo tem data limite sexta 06/11/2026
  Quando abro a lista de empréstimos
  Então ele aparece como "Vigente" com o texto "Prazo venceu em 06/11/2026; devolução sem atraso até 09/11/2026"
- Cenário: filtrar só atrasados
  Dado que estou na lista de empréstimos
  Quando deixo marcado apenas o filtro "Atrasado"
  Então vejo somente os empréstimos cujo vencimento efetivo já passou e que não foram encerrados
- Cenário: filtrar encerrados
  Dado que tenho um empréstimo devolvido e um não devolvido
  Quando deixo marcado apenas o filtro "Encerrado"
  Então vejo os dois, cada um com a sua situação ("Devolvido" ou "Não devolvido")

### HU13 — Ver o que vence em breve

Como dono, quero ver na tela inicial os empréstimos que estão perto de vencer, para lembrar o contato antes que atrase.
Regras relacionadas: RN44, RN45, RN46, RN47, RN80
Critérios de aceite:

- Cenário: vence em 2 dias
  Dado que hoje é 15/11/2026 e o empréstimo de "Dom Casmurro" para "Ana Souza" tem data limite 17/11/2026
  Quando abro a tela inicial
  Então vejo em "Vencem em breve" o item "Dom Casmurro com Ana Souza vence em 2 dias (17/11/2026)"
- Cenário: vence hoje
  Dado que hoje é 17/11/2026 e a data limite é 17/11/2026
  Quando abro a tela inicial
  Então vejo o item com o texto "vence hoje"
- Cenário: durante a tolerância
  Dado que hoje é domingo 08/11/2026 e a data limite foi sexta 06/11/2026
  Quando abro a tela inicial
  Então vejo em "Vencem em breve" o texto "Prazo venceu em 06/11/2026; devolução sem atraso até 09/11/2026"
- Cenário: fora da janela
  Dado que hoje é 14/11/2026 e a data limite é 17/11/2026
  Quando abro a tela inicial
  Então esse empréstimo não aparece em "Vencem em breve"
- Cenário: item some após renovação
  Dado que hoje é 15/11/2026 e o empréstimo com data limite 17/11/2026 aparece em "Vencem em breve"
  Quando renovo o empréstimo por 10 dias e volto à tela inicial
  Então ele não aparece mais em "Vencem em breve"
- Cenário: cartões dos empréstimos em aberto
  Dado que "Dom Casmurro", com foto, está emprestado a "Ana Souza" com data limite 17/11/2026, e "Abbey Road", sem foto, está emprestado a "Bruno Lima" com data limite 20/11/2026
  Quando abro a tela inicial
  Então vejo em "Empréstimos em aberto" o cartão de "Dom Casmurro", com a foto e "com Ana Souza", antes do cartão de "Abbey Road", com o ícone de CD
- Cenário: nenhum empréstimo em aberto
  Dado que não tenho empréstimos vigentes nem atrasados
  Quando abro a tela inicial
  Então vejo em "Empréstimos em aberto" a mensagem "Nenhum empréstimo em aberto"

### HU14 — Consultar histórico do objeto

Como dono, quero ver o histórico de empréstimos de um objeto, para saber com quem ele já esteve, por quanto tempo e se houve atraso.
Regras relacionadas: RN50, RN51, RN52, RN53
Critérios de aceite:

- Cenário: histórico com empréstimos encerrados e em aberto
  Dado que "Dom Casmurro" foi emprestado a "Bruno Lima" de 01/09/2026 a 10/09/2026 (data limite terça 08/09/2026) e hoje está com "Ana Souza" desde 02/11/2026
  Quando abro o histórico de "Dom Casmurro"
  Então vejo primeiro o empréstimo de "Ana Souza", em aberto
  E depois o de "Bruno Lima": 9 dias emprestado, houve atraso "Sim, 2 dias"
- Cenário: objeto sem empréstimos
  Dado que "Abbey Road" nunca foi emprestado
  Quando abro o histórico de "Abbey Road"
  Então vejo a mensagem "Este objeto ainda não foi emprestado"
- Cenário: empréstimo não devolvido no histórico
  Dado que "FIFA 23" foi registrado como não devolvido com o motivo "Bruno perdeu o jogo na mudança"
  Quando abro o histórico de "FIFA 23"
  Então vejo o empréstimo com situação "Não devolvido" e o motivo informado

### HU15 — Ver os atrasados

Como dono, quero ver na tela inicial cada empréstimo atrasado e há quantos dias, para não esquecer de cobrar a devolução.
Regras relacionadas: RN26, RN27, RN28, RN44, RN48, RN49
Critérios de aceite:

- Cenário: primeiro dia de atraso
  Dado que o empréstimo de "Dom Casmurro" com "Ana Souza" tem data limite terça 17/11/2026 e não foi devolvido
  Quando abro a tela inicial em 18/11/2026
  Então vejo em "Atrasados" o item "Dom Casmurro com Ana Souza está atrasado há 1 dia"
- Cenário: contagem atualizada
  Dado que o empréstimo continua atrasado
  Quando abro a tela inicial em 19/11/2026
  Então o item mostra "atrasado há 2 dias"
- Cenário: tolerância não é atraso
  Dado que a data limite foi sexta 06/11/2026
  Quando abro a tela inicial no sábado 07/11/2026
  Então o empréstimo não aparece em "Atrasados"
- Cenário: item sai com a devolução
  Dado que o empréstimo está atrasado
  Quando registro a devolução e volto à tela inicial
  Então ele não aparece mais em "Atrasados"
- Cenário: nenhum atraso
  Dado que não tenho empréstimos atrasados
  Quando abro a tela inicial
  Então vejo em "Atrasados" a mensagem "Nenhum empréstimo atrasado"

### HU16 — Escolher os pontos facultativos

Como dono, quero decidir quais pontos facultativos contam como dias sem expediente, para que a tolerância siga o meu critério.
Regras relacionadas: RN25, RN26, RN36, RN57, RN58, RN59, RN78
Critérios de aceite:

- Cenário: sugestão inicial
  Dado que acabei de criar minha conta
  Quando abro as configurações
  Então vejo "Carnaval (segunda e terça)" e "Corpus Christi" na lista de datas não úteis, e "Quarta-feira de Cinzas" não aparece
- Cenário: excluir Carnaval
  Dado que "Carnaval (segunda e terça)" está na lista e um empréstimo em aberto tem data limite sexta 13/02/2026
  Quando excluo "Carnaval (segunda e terça)" da lista e confirmo
  Então o empréstimo passa a mostrar "devolução sem atraso até 16/02/2026" em vez de 18/02/2026
- Cenário: incluir Quarta-feira de Cinzas
  Dado que "Carnaval (segunda e terça)" está na lista e um empréstimo em aberto tem data limite sexta 13/02/2026
  Quando clico em "Cadastrar data", escolho o nome "Quarta-feira de Cinzas" e salvo
  Então o empréstimo passa a mostrar "devolução sem atraso até 19/02/2026"
- Cenário: devolução já registrada não muda
  Dado que um empréstimo com data limite sexta 13/02/2026 foi devolvido em 18/02/2026 sem atraso, com Carnaval na lista
  Quando excluo "Carnaval (segunda e terça)" da lista
  Então essa devolução continua sem atraso no histórico
- Cenário: feriado nacional não aparece
  Dado que estou nas configurações
  Quando vejo a lista de datas não úteis
  Então feriados nacionais, como a Sexta-feira Santa, não aparecem para excluir
- Cenário: editar o Carnaval à realidade do dono
  Dado que "Carnaval (segunda e terça)" está na lista e um empréstimo em aberto tem data limite sexta 13/02/2026
  Quando edito o Carnaval para o nome "Carnaval (só terça)", só com o dia 17/02/2026, e salvo
  Então a lista mostra "Carnaval (só terça)" em 17/02/2026, e o empréstimo passa a mostrar "devolução sem atraso até 16/02/2026"
- Cenário: data editada vale só no ano
  Dado que editei o Carnaval de 2026 para só 17/02/2026
  Quando chega 2027
  Então o Carnaval aparece com o nome que dei e as datas calculadas de 2027 (08/02 e 09/02)
- Cenário: configuração de cada conta
  Dado que outro dono excluiu o Carnaval e cadastrou outras datas na conta dele
  Quando abro as minhas configurações
  Então a minha lista e os meus vencimentos não mudaram
- Cenário: cadastrar outra data não útil
  Dado que um empréstimo em aberto tem data limite terça 10/11/2026 e hoje é quarta 11/11/2026
  Quando clico em "Cadastrar data", informo 11/11/2026 e o nome "Aniversário da cidade", sem justificativa, e salvo
  Então a data aparece na lista e o empréstimo passa a mostrar "devolução sem atraso até 12/11/2026" em vez de "Atrasado há 1 dia"
- Cenário: data repetida
  Dado que 09/07/2026 já está cadastrada
  Quando cadastro de novo 09/07/2026
  Então vejo "Essa data já está cadastrada" e nada é salvo
- Cenário: data sem nome
  Dado que estou cadastrando uma data
  Quando salvo sem informar o nome do feriado
  Então vejo "Informe o nome do feriado" e nada é salvo
- Cenário: cadastrar um período
  Dado que hoje é quinta 24/12/2026 e um empréstimo em aberto tem data limite quarta 23/12/2026, que sem outras datas estaria "Atrasado há 1 dia"
  Quando clico em "Cadastrar data", informo a data inicial 24/12/2026, a data final 31/12/2026 e o nome "Recesso de fim de ano", e salvo
  Então a lista mostra uma linha só, "24/12/2026 a 31/12/2026", com o nome "Recesso de fim de ano"
  E o empréstimo passa a mostrar "Prazo venceu em 23/12/2026; devolução sem atraso até 04/01/2027" (01/01/2027 é feriado, seguido de fim de semana)
- Cenário: data final anterior à inicial
  Dado que estou cadastrando uma data
  Quando informo a data inicial 10/12/2026 e a data final 05/12/2026
  Então vejo "A data final não pode ser anterior à data inicial" e nada é salvo
- Cenário: período longo demais
  Dado que estou cadastrando uma data
  Quando informo a data inicial 01/01/2027 e a data final 15/03/2027
  Então vejo "O período deve ter no máximo 60 dias" e nada é salvo
- Cenário: período sobreposto a uma data cadastrada
  Dado que 08/12/2026 já está cadastrada
  Quando cadastro o período de 07/12/2026 a 09/12/2026
  Então vejo "O período inclui uma data já cadastrada" e nada é salvo
- Cenário: data dentro de um período cadastrado
  Dado que o período de 24/12/2026 a 31/12/2026 está cadastrado
  Quando cadastro a data 28/12/2026, sem data final
  Então vejo "Essa data já está cadastrada" e nada é salvo

### HU17 — Cancelar empréstimo registrado por engano

*(Revista: era "Excluir empréstimo registrado por engano".)*

Como dono, quero cancelar um empréstimo que registrei errado, para manter o controle do acervo fiel ao que aconteceu de fato sem perder o registro.
Regras relacionadas: RN10, RN16, RN20, RN60, RN61, RN62, RN118
Critérios de aceite:

- Cenário: cancelar empréstimo em aberto
  Dado que registrei "Dom Casmurro" para "Bruno Lima", mas quem pegou foi "Ana Souza"
  Quando escolho "Cancelar empréstimo" e confirmo "Cancelar o empréstimo de Dom Casmurro para Bruno Lima? Ele continua no histórico do objeto, marcado como cancelado, e deixa de contar para o status do objeto, os prazos e o painel."
  Então o empréstimo mostra a situação "Cancelado" e não aparece mais na lista (sem o filtro "Cancelado") nem no painel
  E o histórico de "Dom Casmurro" o mostra como "Cancelado em DD/MM/AAAA"
  E "Dom Casmurro" volta a "Disponível", e posso registrá-lo para "Ana Souza"
- Cenário: desistir na confirmação
  Dado que escolhi cancelar um empréstimo
  Quando volto na confirmação
  Então nada muda
- Cenário: devolução registrada por engano
  Dado que "Dom Casmurro" foi emprestado a "Ana Souza" em 02/11/2026 com prazo de 15 dias e registrei a devolução por engano, mas o livro continua com ela
  Quando cancelo esse empréstimo e registro de novo o empréstimo para "Ana Souza" com data 02/11/2026 e prazo de 15 dias
  Então o empréstimo novo fica em aberto com data limite 17/11/2026
- Cenário: cancelamento libera o contato
  Dado que o único empréstimo atrasado de "Bruno Lima" foi registrado por engano
  Quando cancelo esse empréstimo e confirmo
  Então "Bruno Lima" volta a poder receber novos empréstimos
- Cenário: estado de conservação não volta sozinho
  Dado que uma devolução registrada por engano mudou o estado de "Abbey Road" de "Ótimo" para "Regular"
  Quando cancelo esse empréstimo
  Então "Abbey Road" continua com estado "Regular" até eu editar o objeto
- Cenário: ver os cancelados
  Dado que tenho um empréstimo cancelado
  Quando marco o filtro "Cancelado" na lista de empréstimos
  Então o vejo com a situação "Cancelado" e sem nenhuma ação disponível
- Cenário: cancelar de novo
  Dado que o empréstimo já foi cancelado
  Quando tento cancelá-lo outra vez (ex.: pedido enviado direto ao servidor)
  Então vejo "Este empréstimo já foi cancelado" e nada muda
- Cenário: não há exclusão
  Quando tento excluir um empréstimo (ex.: pedido enviado direto ao servidor)
  Então o pedido é recusado e o empréstimo continua guardado

### HU18 — Gerenciar contas

Como administrador da plataforma, quero cadastrar contas, com a comunidade e o papel iniciais, e desativar, reativar e redefinir a senha de qualquer conta, para controlar quem usa o sistema.
Regras relacionadas: RN02, RN63, RN64, RN65, RN66, RN67, RN74, RN98, RN106
Critérios de aceite:

- Cenário: cadastrar conta de membro
  Dado que estou conectado como administrador da plataforma
  Quando cadastro o e-mail "victor@exemplo.com", o nome de usuário "victor", uma senha inicial de 10 caracteres, a comunidade "Condomínio Aurora" e o papel Membro
  Então a conta aparece na lista de contas como "ativa"
  E ela já entra na comunidade "Condomínio Aurora", sem precisar de aprovação
- Cenário: e-mail já usado
  Dado que já existe uma conta com o e-mail "victor@exemplo.com"
  Quando tento cadastrar outra conta com esse e-mail
  Então vejo a mensagem "Já existe uma conta com este e-mail" e nada é salvo
- Cenário: nome de usuário já usado
  Dado que já existe uma conta com o nome de usuário "victor"
  Quando tento cadastrar outra conta com o nome de usuário "Victor"
  Então vejo a mensagem "Já existe uma conta com este nome de usuário" e nada é salvo
- Cenário: nome de usuário inválido
  Dado que estou cadastrando uma conta
  Quando informo o nome de usuário "vi"
  Então vejo a mensagem "O nome de usuário deve ter de 3 a 30 caracteres: letras sem acento, números, ponto, hífen ou sublinhado" e nada é salvo
- Cenário: senha curta
  Dado que estou cadastrando uma conta
  Quando informo uma senha inicial de 6 caracteres
  Então vejo a mensagem "A senha deve ter pelo menos 8 caracteres" e nada é salvo
- Cenário: dar a condição de administrador da plataforma
  Dado que a conta "victor@exemplo.com" é só membro
  Quando marco que ela é administradora da plataforma
  Então, na próxima ação, essa conta passa a ter as opções da plataforma
- Cenário: desativar e reativar
  Dado que a conta "victor@exemplo.com" tem 3 objetos na comunidade "Condomínio Aurora"
  Quando desativo a conta
  Então ela não consegue mais entrar, em nenhuma comunidade
  E, quando reativo a conta, ela entra de novo e vê os mesmos 3 objetos
- Cenário: último administrador da plataforma
  Dado que sou o único administrador da plataforma ativo
  Quando tento desativar a minha conta ou tirar de mim a condição de administrador da plataforma
  Então vejo a mensagem "É preciso manter pelo menos um administrador da plataforma ativo" e nada muda
- Cenário: administrador da comunidade não gerencia contas
  Dado que estou conectado como administrador da comunidade "Condomínio Aurora"
  Então não vejo a opção de gerenciar contas
  E, se o pedido de desativar uma conta ou trocar a senha chegar mesmo assim, é recusado com "Você não tem permissão para esta ação"

### HU19 — Definir as permissões dos papéis da comunidade

Como administrador da comunidade, quero escolher o que o papel Membro pode fazer na minha comunidade, para limitar as ações dos membros quando for preciso, sem afetar nenhuma outra comunidade.
Regras relacionadas: RN68, RN69, RN70, RN71, RN99
Critérios de aceite:

- Cenário: permissões iniciais
  Dado que a comunidade "Condomínio Aurora" acabou de ser criada
  Quando abro as permissões do papel Membro
  Então todas as ações da lista estão permitidas
- Cenário: retirar uma permissão
  Dado que retiro a permissão "Excluir objeto" do papel Membro em "Condomínio Aurora"
  Quando um membro dessa comunidade abre o objeto "Abbey Road"
  Então a opção de excluir não aparece
  E, se o pedido de exclusão chegar mesmo assim, é recusado com "Você não tem permissão para esta ação" e o objeto continua cadastrado
- Cenário: outra comunidade não é afetada
  Dado que retirei a permissão "Excluir objeto" do papel Membro em "Condomínio Aurora"
  Quando um membro da comunidade "Escola Horizonte" abre um objeto dele
  Então a opção de excluir continua aparecendo
- Cenário: consulta continua liberada
  Dado que retirei todas as permissões do papel Membro
  Quando um membro entra na comunidade
  Então ele ainda vê os próprios objetos, contatos, empréstimos, o painel e os históricos
- Cenário: administrador não é limitado
  Dado que retirei a permissão "Excluir objeto" do papel Membro
  Quando, como administrador da comunidade, excluo um objeto sem empréstimo em aberto
  Então o objeto é excluído

### HU20 — Trabalhar nos dados de um membro

Como administrador da comunidade (ou da plataforma), quero ver e alterar os objetos, contatos e empréstimos de um membro da comunidade, para dar suporte.
Regras relacionadas: RN03, RN05–RN62, RN72, RN73, RN99, RN105
Critérios de aceite:

- Cenário: escolher a conta
  Dado que estou conectado como administrador da comunidade "Condomínio Aurora"
  Quando escolho a conta "victor@exemplo.com", membro dela
  Então vejo os objetos, contatos, empréstimos e o painel dessa conta, com "victor@exemplo.com" indicado na tela
- Cenário: alteração vale para o membro
  Dado que escolhi a conta "victor@exemplo.com"
  Quando cadastro o objeto "Abbey Road"
  Então, ao entrar com "victor@exemplo.com", o membro vê "Abbey Road" na lista de objetos
- Cenário: regras de negócio continuam valendo
  Dado que escolhi a conta "victor@exemplo.com" e o contato "Bruno Lima" dessa conta tem empréstimo atrasado
  Quando tento registrar um novo empréstimo para "Bruno Lima"
  Então o empréstimo é recusado como na RN20
- Cenário: sem mistura de contas
  Dado que escolhi a conta "victor@exemplo.com"
  Então só posso escolher objetos e contatos dessa conta ao registrar um empréstimo
- Cenário: conta de outra comunidade
  Dado que a conta "paulo@exemplo.com" só participa da comunidade "Escola Horizonte"
  Quando, na comunidade "Condomínio Aurora", peço os dados dessa conta pelo endereço, com o identificador dela
  Então o pedido é recusado com "Conta não encontrada" e nada é mostrado nem alterado
- Cenário: plataforma sem conta escolhida
  Dado que sou administrador da plataforma e não participo da comunidade "Condomínio Aurora"
  Quando tento cadastrar um objeto nela sem escolher a conta em que vou trabalhar
  Então vejo a mensagem "Escolha a conta em que vai trabalhar" e nada é salvo

### HU21 — Criar conta e escolher a comunidade

*(Revista pelo uso pessoal e pelo convidado: a criação de conta tem três modos, RN126; esta história descreve o modo "Quero entrar numa comunidade". Os outros dois estão na HU34 e na HU35.)*

Como pessoa que ainda não tem conta, quero criar a minha conta escolhendo a comunidade a que pertenço, para o administrador dela me aprovar e eu emprestar e pegar emprestado com os outros membros.
Regras relacionadas: RN63, RN77, RN96, RN97, RN100, RN126
Critérios de aceite:

- Cenário: buscar a comunidade
  Dado que existem as comunidades ativas "Condomínio Aurora" e "Escola Horizonte"
  Quando digito "aur" no campo Comunidade
  Então vejo "Condomínio Aurora" e não vejo "Escola Horizonte"
- Cenário: busca com menos de 3 letras
  Dado que estou criando uma conta
  Quando digito "au" no campo Comunidade
  Então não vejo nenhuma comunidade
- Cenário: comunidade desativada não aparece
  Dado que a plataforma desativou a comunidade "Escola Horizonte"
  Quando digito "hori" no campo Comunidade
  Então não vejo nenhuma comunidade
- Cenário: criar conta
  Dado que estou na tela de criar conta
  Quando informo "ana.souza@exemplo.com", o nome de usuário "ana.souza", a senha "senha-da-ana", a mesma senha na confirmação e escolho "Condomínio Aurora"
  Então vejo "Cadastro enviado. Aguarde a aprovação do administrador da comunidade Condomínio Aurora."
  E a conta nasce com participação pendente e papel Membro
- Cenário: sem escolher a comunidade
  Dado que estou criando uma conta
  Quando deixo o campo Comunidade vazio, ou mando um identificador que não existe ou de comunidade desativada
  Então vejo a mensagem "Escolha a comunidade", junto com os outros erros de preenchimento, e nada é salvo
- Cenário: sem perfil no cadastro
  Dado que estou criando uma conta
  Então não vejo a escolha "Sou dono"/"Peguei emprestado"
  E, se o pedido chegar com tipo ou perfil, é recusado com "Dados inválidos"
- Cenário: os três modos
  Dado que estou na tela de criar conta
  Então vejo as escolhas "Quero controlar meus empréstimos", "Recebi um código de convite" e "Quero entrar numa comunidade", e a busca de comunidade só aparece na terceira
  E, nas duas primeiras, entro direto depois de criar a conta (HU34, HU35)

### HU22 — Convidar o contato

Como dono, quero mandar um código ao amigo que pegou emprestado, para que ele acompanhe pelo sistema o que está com ele.
Regras relacionadas: RN81, RN82, RN83, RN84, RN85
Critérios de aceite:

- Cenário: gerar o convite
  Dado que hoje é 10/11/2026 e "Ana Souza" é meu contato, sem ligação
  Quando clico em "Gerar convite"
  Então vejo um código no formato XXXX-XXXX, por exemplo "K7PM-29QX", e "Vale até 17/11/2026, para uma única vez."
  E o botão "Copiar código" copia só "K7PM-29QX"
- Cenário: usar o código
  Dado que a conta "ana.souza" recebeu o código "K7PM-29QX"
  Quando ela clica em "Tenho um código", informa "K7PM29QX" e confirma
  Então ela vê "Agora você vê o que pegou emprestado de victor."
  E, na minha lista de contatos, "Ana Souza" passa a mostrar "Usa o sistema"
- Cenário: código vencido
  Dado que o convite "K7PM-29QX" foi gerado em 10/11/2026
  Quando a conta "ana.souza" o informa em 18/11/2026
  Então ela vê "Código de convite inválido ou expirado" e nada é ligado
- Cenário: código já usado
  Dado que a conta "ana.souza" já usou o código "K7PM-29QX"
  Quando a conta "bruno" informa o mesmo código
  Então ela vê "Código de convite inválido ou expirado"
- Cenário: código trocado
  Dado que gerei o convite "K7PM-29QX" para "Ana Souza" e depois cliquei em "Gerar convite" de novo
  Quando a conta "ana.souza" informa "K7PM-29QX"
  Então ela vê "Código de convite inválido ou expirado", e só o código novo vale
- Cenário: contato que já usa o sistema
  Dado que "Ana Souza" está ligada à conta "ana.souza"
  Quando o pedido de gerar convite para ela chega ao servidor
  Então é recusado com "Este contato já usa o sistema. Desfaça a ligação para gerar outro convite"
- Cenário: desfazer a ligação
  Dado que "Ana Souza" está ligada à conta "ana.souza"
  Quando clico em "Desfazer ligação" e confirmo
  Então "Ana Souza" deixa de mostrar "Usa o sistema" e volta a ter "Gerar convite"
  E a conta "ana.souza" deixa de ver os empréstimos de "Ana Souza", inclusive o histórico
- Cenário: convite de um contato meu
  Dado que gerei o convite "K7PM-29QX" para o meu contato "Ana Souza"
  Quando eu mesmo informo "K7PM-29QX" na minha área "Peguei emprestado"
  Então vejo "Você não pode usar o convite de um contato seu"
- Cenário: segundo contato do mesmo dono
  Dado que a conta "ana.souza" já está ligada ao contato "Ana Souza" de "victor"
  Quando ela informa um convite do contato "Ana S." de "victor"
  Então ela vê "Sua conta já está ligada a um contato deste dono"
- Cenário: limite de tentativas
  Dado que a conta "ana.souza" informou 10 códigos inválidos na última hora
  Quando ela informa outro código
  Então vê "Muitas tentativas. Tente novamente mais tarde" até passar 1 hora da primeira dessas tentativas

### HU23 — Ver o que peguei emprestado

Como quem pegou emprestado, quero ver o que está comigo, de quem é e até quando, e o histórico do que já devolvi, para não perder prazos.
Regras relacionadas: RN25, RN57, RN78, RN86, RN87, RN88, RN95
Critérios de aceite:

- Cenário: em aberto e histórico
  Dado que hoje é 15/11/2026 e a conta "ana.souza" está ligada ao contato "Ana Souza" de "victor", que tem "Dom Casmurro" em aberto com data limite 17/11/2026 e "Abbey Road" devolvido em 10/09/2026
  Quando ela abre "Peguei emprestado"
  Então vê em "Em aberto" o cartão de "Dom Casmurro", "de victor", com "17/11/2026 — faltam 2 dias"
  E vê "Abbey Road" em "Histórico", com a situação "Devolvido"
- Cenário: empréstimos de dois donos
  Dado que a conta "ana.souza" está ligada a contatos de "victor" e de "carla"
  Quando ela abre "Peguei emprestado"
  Então vê os empréstimos dos dois, cada um com "de victor" ou "de carla", em ordem de data limite
- Cenário: calendário do dono
  Dado que hoje é quarta 11/11/2026, "Dom Casmurro" tem data limite terça 10/11/2026 e "victor" cadastrou 11/11/2026 como data não útil
  Quando a conta "ana.souza" abre o detalhe de "Dom Casmurro"
  Então vê "Prazo venceu em 10/11/2026; devolução sem atraso até 12/11/2026", como "victor" vê
- Cenário: detalhe do empréstimo
  Dado que "Furadeira Bosch" tem a observação "220 V; acompanha maleta e 3 brocas" e está emprestada a "Ana Souza"
  Quando a conta "ana.souza" abre o empréstimo
  Então vê a foto e a observação do objeto, o dono "victor" com o e-mail dele, as datas, a situação e o estado de saída
  E não vê o nome, o telefone, o e-mail nem a observação que "victor" cadastrou para o contato "Ana Souza"
- Cenário: empréstimo de outra pessoa
  Dado que "Bruno Lima" tem um empréstimo de "victor"
  Quando a conta "ana.souza" abre o endereço desse empréstimo
  Então o empréstimo é tratado como inexistente
- Cenário: sem empréstimos
  Dado que a conta "ana.souza" está ligada a um contato sem empréstimos
  Quando ela abre "Peguei emprestado"
  Então vê "Nenhum empréstimo em aberto" e "Nenhum empréstimo encerrado"

### HU24 — Informar a devolução com foto

Como quem pegou emprestado, quero avisar o dono que devolvi o objeto, com uma foto, para registrar o estado em que ele voltou.
Regras relacionadas: RN34, RN79, RN89, RN90, RN92
Critérios de aceite:

- Cenário: informar com foto
  Dado que hoje é 16/11/2026 e "Dom Casmurro" está com a conta "ana.souza", com data limite 17/11/2026
  Quando ela clica em "Informar devolução", anexa uma foto do livro, mantém a data 16/11/2026, escreve "Deixei com o porteiro" e confirma
  Então o detalhe mostra "Devolução informada em 16/11/2026 — aguardando o dono", sem o botão "Informar devolução"
  E o empréstimo continua "Vigente"
- Cenário: sem foto
  Dado que estou informando a devolução
  Quando confirmo sem anexar foto
  Então vejo "Anexe uma foto do objeto" e nada é salvo
- Cenário: data futura
  Dado que hoje é 16/11/2026
  Quando informo a devolução com a data 18/11/2026
  Então vejo "A data de devolução não pode ser futura" e nada é salvo
- Cenário: aviso recusado
  Dado que o dono recusou a devolução que informei
  Quando abro o empréstimo
  Então vejo "O dono não confirmou a devolução informada em DD/MM/AAAA" e o botão "Informar devolução" de novo
- Cenário: empréstimo encerrado
  Dado que "Abbey Road" já foi devolvido
  Quando abro esse empréstimo no histórico
  Então não vejo o botão "Informar devolução"

### HU25 — Confirmar ou recusar a devolução informada

Como dono, quero confirmar ou recusar a devolução que o amigo informou, para que o empréstimo só seja encerrado quando o objeto voltar de fato.
Regras relacionadas: RN36, RN90, RN91, RN92, RN93
Critérios de aceite:

- Cenário: ver o aviso
  Dado que a conta "ana.souza" informou a devolução de "Dom Casmurro" em 16/11/2026 com o comentário "Deixei com o porteiro"
  Quando abro a tela inicial e o empréstimo
  Então o cartão mostra a tag "Devolução informada", e o detalhe mostra a faixa "Devolução informada por ana.souza em 16/11/2026" com o comentário e a foto, e os botões "Confirmar devolução" e "Recusar aviso"
- Cenário: confirmação tardia sem atraso
  Dado que "Dom Casmurro" tem data limite terça 17/11/2026 e a conta "ana.souza" informou a devolução em 17/11/2026
  Quando confirmo a devolução na segunda 23/11/2026, sem mudar a data
  Então o empréstimo fica "Devolvido" em 17/11/2026, sem atraso
- Cenário: recusar
  Dado que a conta "ana.souza" informou a devolução de "Dom Casmurro", mas o livro não chegou
  Quando clico em "Recusar aviso" e confirmo
  Então o aviso some, o empréstimo continua em aberto, e "ana.souza" vê que não confirmei
- Cenário: não devolução com aviso pendente
  Dado que há devolução informada pendente para "Dom Casmurro"
  Quando registro a não devolução
  Então o empréstimo fica "Não devolvido" e o aviso é descartado

### HU26 — Passar a emprestar (removida)

Removida pelas comunidades: não há mais perfis Dono e Contato, e todo membro empresta e pega emprestado (RN63, D53). A RN94 também foi removida. Os números HU26 e RN94 ficam reservados.

### HU27 — Criar comunidade e indicar o administrador

Como administrador da plataforma, quero criar comunidades e indicar quem as administra, para que um grupo de pessoas passe a usar o sistema.
Regras relacionadas: RN64, RN96, RN98, RN104
Critérios de aceite:

- Cenário: criar comunidade
  Dado que estou conectado como administrador da plataforma
  Quando crio a comunidade "Condomínio Aurora"
  Então ela aparece na tela Comunidades como ativa, com 0 membros e 0 pendentes
  E as permissões do papel Membro nela começam todas permitidas
- Cenário: nome vazio
  Quando tento criar uma comunidade sem nome
  Então vejo a mensagem "Informe o nome da comunidade" e nada é salvo
- Cenário: nome repetido
  Dado que existe a comunidade "Condomínio Aurora"
  Quando tento criar a comunidade "condomínio aurora"
  Então vejo a mensagem "Já existe uma comunidade com este nome" e nada é salvo
- Cenário: indicar o administrador
  Dado que a comunidade "Condomínio Aurora" não tem administrador e existe a conta "victor"
  Quando indico "victor" (ou o e-mail dele) como administrador
  Então "victor" fica com participação Aprovada, papel Administrador, e entra na comunidade na mesma hora
- Cenário: conta inexistente
  Quando indico o nome de usuário "ninguem" como administrador
  Então vejo a mensagem "Conta não encontrada" e nada é salvo
- Cenário: desativar a comunidade
  Dado que a comunidade "Condomínio Aurora" tem membros e objetos
  Quando a desativo
  Então ninguém consegue trabalhar nela, e ela deixa de aparecer na busca
  E, quando a reativo, os membros voltam a entrar e vêem os mesmos dados
- Cenário: só a plataforma cria comunidades
  Dado que estou conectado como administrador de uma comunidade
  Então não vejo a opção de criar comunidades
  E, se o pedido chegar mesmo assim, é recusado com "Você não tem permissão para esta ação"

### HU28 — Aprovar, recusar e suspender participação

Como administrador da comunidade, quero decidir quem entra na minha comunidade e suspender quem não deve mais usá-la, para manter o grupo fechado.
Regras relacionadas: RN97, RN99, RN100, RN101
Critérios de aceite:

- Cenário: destaque no painel
  Dado que "ana.souza" pediu para participar da comunidade "Condomínio Aurora"
  Quando abro o painel como administrador dela
  Então vejo um destaque com a quantidade de cadastros pendentes, que leva à lista
- Cenário: aprovar
  Dado que "ana.souza" está na lista de cadastros pendentes, com e-mail e data do pedido
  Quando aprovo o cadastro
  Então ela passa à lista de membros, e na próxima entrada trabalha na comunidade
- Cenário: recusar
  Dado que "ana.souza" está pendente
  Quando recuso o cadastro
  Então a participação some da lista, e ela pode pedir de novo
- Cenário: recusar quem já foi aprovado
  Dado que "victor" já é membro aprovado
  Quando peço para recusar a participação dele
  Então vejo a mensagem "Só é possível recusar cadastros pendentes" e nada muda
- Cenário: suspender e reativar
  Dado que "victor" é membro com 3 objetos
  Quando o suspendo
  Então ele não consegue mais trabalhar nesta comunidade, mas continua entrando nas outras em que é aprovado
  E, quando o reativo, ele volta a ver os mesmos 3 objetos
- Cenário: último administrador
  Dado que sou o único administrador aprovado da comunidade
  Quando tento me suspender, me rebaixar a Membro ou me remover
  Então vejo a mensagem "É preciso manter pelo menos um administrador na comunidade" e nada muda
- Cenário: promover e rebaixar
  Dado que "victor" é membro aprovado
  Quando o promovo a administrador
  Então ele passa a ver as telas de administração desta comunidade
  E não posso promover quem ainda está pendente ou suspenso sem antes aprová-lo ou reativá-lo
- Cenário: nada fora da minha comunidade
  Dado que "victor" também participa da comunidade "Escola Horizonte"
  Quando abro a lista de membros de "Condomínio Aurora"
  Então vejo só a participação dele nela, sem saber de quais outras comunidades ele participa
  E não posso desativar a conta dele nem trocar a senha

### HU29 — Participar de outra comunidade

Como membro, quero pedir para participar de outra comunidade com a mesma conta, para usar o sistema em mais de um grupo.
Regras relacionadas: RN96, RN101, RN103, RN121
Critérios de aceite:

- Cenário: pedir participação
  Dado que estou conectado e participo só de "Condomínio Aurora"
  Quando, em "Minhas comunidades", escolho "Participar de outra comunidade" e busco "hori"
  E escolho "Escola Horizonte"
  Então "Escola Horizonte" aparece em "Minhas comunidades" como pendente, e meus dados de "Condomínio Aurora" continuam como estavam
- Cenário: pedir de novo
  Dado que minha participação em "Escola Horizonte" está pendente ou aprovada
  Quando peço participação nela outra vez
  Então nada de novo é criado e vejo a situação atual
- Cenário: depois de recusada
  Dado que o administrador de "Escola Horizonte" recusou meu pedido
  Quando peço participação de novo
  Então o pedido volta a ficar pendente
- Cenário: participação suspensa
  Dado que o administrador de "Escola Horizonte" suspendeu minha participação
  Quando peço participação nela
  Então vejo "Sua participação nesta comunidade está suspensa. Fale com o administrador da comunidade" e nada muda
- Cenário: comunidade inválida
  Quando mando um pedido sem comunidade, com comunidade que não existe ou desativada
  Então vejo a mensagem "Escolha a comunidade" e nada é salvo
- Cenário: sem nenhuma participação ativa
  Dado que todas as minhas participações foram recusadas ou suspensas
  Quando entro
  Então vejo só a tela "Participar de uma comunidade", com a mesma busca e as opções "Usar só para os meus empréstimos" (HU34) e "Tenho um código" (HU35)
- Cenário: uso pessoal não é comunidade
  Quando mando um pedido de participação com o identificador de um uso pessoal
  Então vejo "Escolha a comunidade" e nada é salvo

### HU30 — Escolher a comunidade em que trabalho

Como membro de mais de uma comunidade (ou administrador da plataforma), quero escolher em qual comunidade estou trabalhando, para ver e alterar só os dados dela.
Regras relacionadas: RN72, RN99, RN102
Critérios de aceite:

- Cenário: escolher a comunidade
  Dado que sou membro aprovado de "Condomínio Aurora" e de "Escola Horizonte"
  Quando escolho "Escola Horizonte" no seletor do menu lateral
  Então volto para o Início e vejo só os objetos, contatos e empréstimos dessa comunidade
- Cenário: conta de trabalho é zerada
  Dado que, como administrador da comunidade, escolhi a conta "victor" em "Condomínio Aurora"
  Quando troco para outra comunidade
  Então a conta de trabalho deixa de estar escolhida
- Cenário: uma comunidade só
  Dado que participo de uma única comunidade
  Então o seletor de comunidade não aparece
- Cenário: primeira entrada
  Dado que participo de duas comunidades e trabalhei por último em "Escola Horizonte"
  Quando entro de novo
  Então começo em "Escola Horizonte"
- Cenário: cabeçalho forjado
  Dado que minha participação em "Escola Horizonte" está pendente, suspensa, ou que não participo dela
  Quando um pedido de dados chega com essa comunidade
  Então é recusado com "Você não tem permissão para esta ação" e nada é mostrado nem alterado
- Cenário: identificador de outra comunidade
  Dado que estou em "Condomínio Aurora" e conheço o identificador de um objeto de "Escola Horizonte"
  Quando tento abrir, alterar ou excluir esse objeto
  Então o objeto é tratado como inexistente e nada muda em "Escola Horizonte"
- Cenário: plataforma vê todas
  Dado que sou administrador da plataforma
  Então o seletor lista todas as comunidades ativas, e em cada uma trabalho com as regras da RN105

### HU31 — Ver os objetos da comunidade

Como membro, quero ver os objetos dos outros membros da minha comunidade e saber quando os emprestados voltam, para decidir o que pedir emprestado.
Regras relacionadas: RN03, RN61, RN88, RN99, RN109, RN110, RN111
Critérios de aceite:

- Cenário: ver o acervo da comunidade
  Dado que "Ana" tem "Dom Casmurro" e "Bruno" tem "Abbey Road", e os dois são membros aprovados de "Condomínio Aurora", onde eu trabalho
  Quando abro "Explorar comunidade"
  Então vejo os dois objetos, cada um com o nome de usuário do dono, e os meus com "Seu objeto"
- Cenário: data de volta sem nome de quem pegou
  Dado que "Dom Casmurro" está emprestado a "Carlos Lima", contato de "Ana", com data limite 17/11/2026
  Quando abro "Explorar comunidade"
  Então vejo "Dom Casmurro" como "Emprestado" com "Volta até 17/11/2026"
  E não vejo "Carlos Lima" nem nenhum dado de contato
- Cenário: objeto atrasado
  Dado que hoje é 19/11/2026 e o empréstimo de "Dom Casmurro" venceu em 17/11/2026
  Quando abro "Explorar comunidade"
  Então vejo "Volta até 17/11/2026 (atrasado)"
- Cenário: empréstimo cancelado não conta
  Dado que o empréstimo de "Dom Casmurro" foi cancelado
  Quando abro "Explorar comunidade"
  Então "Dom Casmurro" aparece como "Disponível", sem data de volta
- Cenário: filtrar por situação, categoria e busca
  Dado que abri "Explorar comunidade", com as três situações marcadas
  Quando deixo marcado só "Disponível", escolho a categoria "Livro" e busco "dom"
  Então vejo só os livros disponíveis cujo nome tem "dom"
- Cenário: sem resultado
  Dado que nenhum objeto atende aos filtros
  Então vejo "Nenhum objeto encontrado para a busca e os filtros escolhidos"; e, se a comunidade não tem objetos, "Nenhum objeto na comunidade"
- Cenário: membro não aprovado
  Dado que "Bruno" está suspenso em "Condomínio Aurora"
  Quando abro "Explorar comunidade"
  Então os objetos de "Bruno" não aparecem
- Cenário: outra comunidade
  Dado que "Escola Horizonte" tem objetos e eu trabalho em "Condomínio Aurora"
  Quando abro "Explorar comunidade" ou o endereço da foto de um objeto de "Escola Horizonte"
  Então não vejo nada dela (a foto é tratada como inexistente)
- Cenário: filtro por situação em "Meus objetos"
  Dado que abri a lista dos meus objetos
  Quando deixo marcado só "Emprestado"
  Então vejo só os meus objetos emprestados

### HU32 — Pedir para pegar um objeto

Como membro, quero pedir para pegar um objeto de outro membro, para o dono saber do meu interesse e combinar a entrega.
Regras relacionadas: RN112, RN113, RN114, RN115, RN117
Critérios de aceite:

- Cenário: pedir um objeto
  Dado que "Dom Casmurro", de "Ana", está disponível na vitrine
  Quando escolho "Quero pegar", informo 7 dias e o recado "Posso buscar no sábado" e escolho "Enviar pedido"
  Então vejo "Pedido enviado" e o pedido aparece em "Meus pedidos" como Pendente, "por 7 dias", com o recado
  E "Ana" vê o pedido com "por 7 dias" e o recado
- Cenário: pedido sem dias
  Quando escolho "Quero pegar" e deixo os dias em branco
  Então vejo "Informe por quantos dias quer usar" e nada é salvo
- Cenário: dias fora do limite
  Quando informo 400 dias
  Então vejo "O prazo deve ser de 1 a 365 dias"
- Cenário: pedir um objeto emprestado
  Dado que "Dom Casmurro" está emprestado, com "Volta até 17/11/2026"
  Quando escolho "Quero pegar"
  Então o pedido é registrado como Pendente
- Cenário: pedido repetido
  Dado que já tenho um pedido Pendente para "Dom Casmurro"
  Quando tento pedir de novo (ex.: pedido enviado direto ao servidor)
  Então vejo "Você já tem um pedido em aberto para este objeto" e nada é criado
- Cenário: objeto meu
  Quando tento pedir um objeto meu
  Então vejo "Você não pode pedir o seu próprio objeto"
- Cenário: objeto extraviado
  Dado que "FIFA 23" está extraviado
  Então o botão "Quero pegar" não aparece e, se o pedido chegar mesmo assim, vejo "Objeto extraviado não pode ser pedido"
- Cenário: cancelar o pedido
  Dado que tenho um pedido Pendente
  Quando escolho "Cancelar pedido"
  Então o pedido passa a "Cancelado", e posso pedir o objeto de novo
- Cenário: cancelar pedido já respondido
  Dado que o dono já aprovou ou recusou o meu pedido
  Quando tento cancelá-lo
  Então vejo "Só um pedido pendente pode ser cancelado" e nada muda
- Cenário: ver a resposta
  Dado que o dono aprovou o meu pedido
  Então vejo "Pedido aprovado — combine com o dono"; se recusou, vejo "Pedido recusado" e posso pedir outra vez
- Cenário: plataforma sem participação
  Dado que sou administrador da plataforma e não participo da comunidade
  Quando tento pedir um objeto dela
  Então vejo "Você não tem permissão para esta ação"

### HU33 — Responder aos pedidos

Como dono, quero ver os pedidos feitos para os meus objetos e aprová-los ou recusá-los, para decidir a quem emprestar.
Regras relacionadas: RN71, RN116, RN117, RN144
Critérios de aceite:

- Cenário: pedidos pendentes no Início
  Dado que "Bruno" e "Carla" pediram "Dom Casmurro", e "Carla" pediu depois
  Quando abro o Início
  Então vejo "Pedidos para os seus objetos", com o pedido de "Bruno" antes do de "Carla" (ordem de chegada), cada um com "Aprovar" e "Recusar"
- Cenário: sem pedidos pendentes
  Dado que não há pedidos pendentes
  Então a seção "Pedidos para os seus objetos" não aparece
- Cenário: pedidos no detalhe do objeto
  Dado que "Dom Casmurro" teve pedidos pendentes, aprovados e recusados
  Quando abro o detalhe dele
  Então vejo "Pedidos" com todos, e aprovo ou recuso os pendentes
- Cenário: aprovar empresta
  Dado que "Bruno" pediu "Dom Casmurro" por 10 dias, o livro está Disponível e "Bruno" não é meu contato
  Quando toco em "Aprovar" e confirmo "Aprovar e emprestar" com o prazo sugerido de 10 dias
  Então o pedido de "Bruno" fica Aprovado e o empréstimo é registrado hoje, com "Bruno", por 10 dias
  E "Bruno" entra nos meus contatos já usando o sistema, sem código de convite, e vê o livro em "Peguei emprestado"
  E o pedido de "Carla" continua Pendente, e o pedido de "Bruno" mostra "Empréstimo registrado" com "Ver empréstimo"
- Cenário: objeto emprestado não deixa aprovar
  Dado que "Dom Casmurro" está emprestado
  Então os pedidos pendentes dele não mostram "Aprovar", e sim "Dá para aprovar quando o objeto voltar."
  E posso recusá-los
- Cenário: regra do empréstimo impede a aprovação
  Dado que "Bruno" é meu contato e tem empréstimo atrasado
  Quando tento aprovar o pedido dele
  Então vejo a mensagem da RN20, nada é gravado e o pedido continua Pendente
- Cenário: registrar depois, pelo pedido aprovado sem empréstimo
  Dado que o empréstimo do pedido aprovado de "Bruno" foi cancelado
  Então o pedido mostra "Registrar empréstimo", e registrar de novo segue as regras do empréstimo
  E, com o empréstimo registrado, tentar de novo mostra "Este pedido já virou empréstimo"
- Cenário: recusar
  Quando recuso o pedido de "Carla"
  Então ele fica Recusado e "Carla" vê "Pedido recusado"
- Cenário: pedido já respondido
  Dado que o pedido já foi aprovado ou recusado
  Quando tento responder de novo
  Então vejo "Este pedido já foi respondido" e nada muda
- Cenário: pedido de objeto de outro membro
  Dado que o objeto é de outro membro e eu não sou administrador da comunidade
  Quando tento responder ao pedido (ex.: pelo endereço dele)
  Então o pedido é tratado como inexistente: "Pedido não encontrado"
- Cenário: sem permissão
  Dado que o administrador da comunidade não permitiu ao papel Membro editar objeto
  Quando tento aprovar ou recusar um pedido
  Então vejo "Você não tem permissão para esta ação" e nada muda
- Cenário: sem permissão de cadastrar empréstimo
  Dado que o papel Membro pode editar objeto, mas não cadastrar empréstimo
  Então vejo só "Recusar" nos pedidos pendentes, e aprovar pelo endereço dá "Você não tem permissão para esta ação"
- Cenário: solicitante que saiu da comunidade
  Dado que "Bruno" foi suspenso
  Então o pedido dele não aparece mais na lista

### HU34 — Usar o sistema só para os meus empréstimos (uso pessoal)

Como dono que não quer entrar em nenhuma comunidade, quero usar o sistema só para controlar os empréstimos que eu faço, para registrar um empréstimo avulso sem depender de um grupo.
Regras relacionadas: RN63, RN99, RN119, RN120, RN121, RN122, RN126, RN128
Critérios de aceite:

- Cenário: criar a conta para controlar os meus empréstimos
  Dado que estou na tela de criar conta
  Quando escolho "Quero controlar meus empréstimos" e informo "ana.souza@exemplo.com", o nome de usuário "ana.souza", a senha "senha-da-ana" e a mesma senha na confirmação
  Então a conta é criada com o meu uso pessoal e eu entro direto no Início, sem aprovação de ninguém
  E vejo o nome "Uso pessoal", nunca "comunidade"
- Cenário: menu do uso pessoal
  Dado que estou trabalhando no meu "Uso pessoal"
  Então o menu mostra Início, "Meus objetos", Contatos, "Emprestei", Configurações, "Peguei emprestado" e "Minhas comunidades"
  E não mostra "Explorar comunidade", "Membros", "Permissões" nem "Trabalhando na conta"
- Cenário: criar o uso pessoal depois, sem nenhuma entrada
  Dado que tenho conta e nenhuma comunidade, e vejo a tela "Participar de uma comunidade"
  Quando clico em "Usar só para os meus empréstimos"
  Então o meu uso pessoal é criado e vou para o Início
- Cenário: criar o uso pessoal já participando de comunidades
  Dado que participo de "Condomínio Aurora" e ainda não tenho uso pessoal
  Quando, em "Minhas comunidades", clico em "Criar meu uso pessoal"
  Então "Uso pessoal" aparece na lista e passo a escolher entre as duas entradas no seletor de comunidade
  E o botão "Criar meu uso pessoal" deixa de aparecer
- Cenário: pedir o uso pessoal de novo
  Dado que já tenho o uso pessoal
  Quando o pedido para criá-lo chega de novo ao servidor
  Então o servidor devolve o mesmo uso pessoal, sem criar outro
- Cenário: fora da busca e sem participação
  Dado que existe o uso pessoal da conta "ana.souza"
  Quando outra pessoa busca "ana" ao criar conta ou pede participação com o identificador dele
  Então ele não aparece na busca, e o pedido é recusado com "Escolha a comunidade"
- Cenário: sem outros administradores nem renomear
  Dado que a plataforma abre o uso pessoal da conta "ana.souza" na tela "Comunidades"
  Quando tenta indicar um administrador ou mudar o nome
  Então vê "O uso pessoal não aceita outros administradores" ou "O uso pessoal não pode ser renomeado", e nada muda
  E a linha mostra a marca "Pessoal"
- Cenário: a plataforma não entra no meu uso pessoal
  Dado que sou administrador da plataforma e não sou "ana.souza"
  Quando um pedido de dados chega com o identificador do uso pessoal de "ana.souza"
  Então é recusado com "Você não tem permissão para esta ação"
  E o seletor de comunidade não lista o uso pessoal dela
- Cenário: dados separados das outras comunidades
  Dado que tenho o uso pessoal e participo de "Condomínio Aurora"
  Quando troco de uma entrada para a outra
  Então vejo só os objetos, contatos e empréstimos de cada uma

### HU35 — Acessar como convidado para informar a devolução

Como quem pegou emprestado, quero acessar o sistema sem entrar em nenhuma comunidade, para ver o que está comigo e informar a devolução.
Regras relacionadas: RN82, RN84, RN85, RN123, RN124, RN125, RN126, RN127, RN128
Critérios de aceite:

- Cenário: criar a conta com o código de convite
  Dado que o dono "victor" gerou o convite "K7PM-29QX" para o contato "Ana Souza"
  Quando, na tela de criar conta, escolho "Recebi um código de convite" e informo e-mail, nome de usuário "ana.souza", senha, confirmação e o código "k7pm29qx"
  Então a conta é criada já ligada ao contato "Ana Souza", entro direto em "Peguei emprestado" e vejo "Agora você vê o que pegou emprestado de victor."
  E o menu mostra só "Peguei emprestado" e "Minhas comunidades"
- Cenário: código inválido na criação de conta
  Dado que estou criando conta no modo "Recebi um código de convite"
  Quando informo um código vencido, já usado ou inexistente
  Então vejo "Código de convite inválido ou expirado", junto com os outros erros de preenchimento, e nada é salvo
- Cenário: "Tenho um código" sem estar em nenhuma comunidade
  Dado que tenho conta, sem nenhuma comunidade, e "victor" me mandou um código
  Quando clico em "Tenho um código", informo o código e confirmo
  Então passo a ser convidado na comunidade dele, vejo "Agora você vê o que pegou emprestado de victor." e vou para "Peguei emprestado"
- Cenário: código de uma comunidade em que não estou trabalhando
  Dado que participo de "Condomínio Aurora" e o código é de um contato de "Escola Horizonte"
  Quando informo o código em "Peguei emprestado"
  Então a ligação é feita, e passo a ser convidado em "Escola Horizonte", sem pedir participação
- Cenário: nome do convidado no uso pessoal do dono
  Dado que sou convidado no uso pessoal de "victor"
  Então a comunidade aparece como "Empréstimos de victor" e, se é uma comunidade comum, com o nome dela
- Cenário: só "Peguei emprestado"
  Dado que sou convidado numa comunidade
  Quando tento abrir objetos, contatos, empréstimos, vitrine, pedidos ou permissões dela, ou usar `?conta=`
  Então vejo "Você não tem permissão para esta ação" e nada é mostrado
- Cenário: informar a devolução
  Dado que sou convidado e "Dom Casmurro" está em aberto no contato ligado a mim
  Quando abro o detalhe, clico em "Informar devolução", anexo uma foto e confirmo
  Então vejo "Devolução informada em 15/11/2026 — aguardando o dono", como em qualquer conta ligada (HU24)
- Cenário: o dono desfaz a ligação
  Dado que sou convidado em "Condomínio Aurora" por causa do contato "Ana Souza"
  Quando o dono desfaz a ligação ou exclui o contato
  Então, no pedido seguinte, perco o acesso a essa comunidade e vejo "Você não tem permissão para esta ação"
- Cenário: já sou membro aprovado
  Dado que sou membro aprovado de "Condomínio Aurora"
  Quando uso o código de um contato de lá
  Então a ligação é feita e o acesso continua o de membro, sem passar a convidado
- Cenário: limite de tentativas
  Dado que informei 10 códigos inválidos na última hora
  Quando informo outro código, em "Tenho um código" ou ao criar conta
  Então vejo "Muitas tentativas. Tente novamente mais tarde"

### HU36 — Receber avisos pelo WhatsApp

Como dono ou como quem pegou emprestado, quero receber uma mensagem no WhatsApp quando um empréstimo ou um pedido muda, para saber o que aconteceu sem precisar abrir o sistema.
Regras relacionadas: RN129, RN131, RN132, RN133, RN134, RN137, RN138, RN148, RN149, RN152
Critérios de aceite:

- Cenário: empréstimo registrado avisa os dois lados
  Dado que "victor" tem telefone e os avisos ligados em "Minha conta"
  E o contato "Ana Souza", sem conta, tem o telefone "(11) 98888-7777" e "A pessoa concordou em receber avisos pelo WhatsApp" marcado
  Quando "victor" registra o empréstimo de "Dom Casmurro" para "Ana Souza" com data limite 30/11/2026
  Então "Ana Souza" recebe "victor registrou no Empresta Aí que te emprestou Dom Casmurro. Devolver até 30/11/2026."
  E "victor" recebe "Empréstimo registrado: Dom Casmurro com Ana Souza, até 30/11/2026." com o link do empréstimo
  E as duas mensagens terminam com "Responda MENU para ver as opções."
- Cenário: contato ligado usa a escolha da conta
  Dado que o contato "Ana Souza" está ligado à conta "ana.souza", que tem telefone e os avisos desligados
  Quando "victor" renova o empréstimo de "Dom Casmurro"
  Então nenhuma mensagem vai para o telefone do contato nem para o da conta "ana.souza"
- Cenário: conta ligada com avisos ligados recebe o link de "Peguei emprestado"
  Dado que a conta "ana.souza", ligada ao contato "Ana Souza", tem telefone e os avisos ligados
  Quando "victor" renova o empréstimo de "Dom Casmurro" até 07/12/2026
  Então "ana.souza" recebe "victor renovou o empréstimo de Dom Casmurro. Nova data limite: 07/12/2026." e "Veja:" com o link do empréstimo em "Peguei emprestado"
- Cenário: contato que não concordou
  Dado que "A pessoa concordou em receber avisos pelo WhatsApp" está desmarcado no contato "Bruno Lima"
  Quando registro um empréstimo para "Bruno Lima"
  Então "Bruno Lima" não recebe mensagem
- Cenário: não devolução não gera aviso
  Dado que "Ana Souza" recebe avisos
  Quando "victor" registra a não devolução de "Dom Casmurro"
  Então nenhuma mensagem é enviada
- Cenário: devolução informada avisa o dono
  Dado que "victor" tem os avisos ligados e "ana.souza" informou a devolução de "Dom Casmurro"
  Então "victor" recebe "Ana Souza informou que devolveu Dom Casmurro. Confirme em" seguido do link do empréstimo
- Cenário: pedido "Quero pegar" e resposta
  Dado que "victor" e "ana.souza" têm os avisos ligados
  Quando "ana.souza" pede "Dom Casmurro" e "victor" aprova o pedido
  Então "victor" recebe "ana.souza quer pegar Dom Casmurro por 7 dias." com o link do objeto
  E "ana.souza" recebe só "Seu pedido para pegar Dom Casmurro foi aprovado por victor. O empréstimo começa hoje: devolver até <data>." com o link do empréstimo em "Peguei emprestado"
- Cenário: WhatsApp fora do ar não atrapalha o empréstimo
  Dado que o WAHA não responde (contêiner parado) ou a sessão está esperando a leitura do QR code
  Quando registro um empréstimo
  Então o empréstimo é registrado normalmente, sem erro na tela
  E a mensagem fica "Aguardando", sem gastar tentativa
  E "Minha conta" mostra "Os avisos pelo WhatsApp estão fora do ar no momento. As mensagens ficam guardadas e saem quando o canal voltar."
  Quando o WAHA volta e a sessão fica conectada
  Então a mensagem é enviada
- Cenário: erro do WAHA com o canal no ar
  Dado que a sessão está conectada e o WAHA responde com erro 500
  Quando registro um empréstimo
  Então a mensagem é tentada até 3 vezes, esperando 30 segundos e depois 2 minutos, e fica "Falhou" com "WAHA respondeu 500"
- Cenário: contato novo começa sem consentimento
  Quando cadastro o contato "Carla Dias" com telefone, sem mexer na caixa
  Então "A pessoa concordou em receber avisos pelo WhatsApp" fica desmarcado e ela não recebe avisos
- Cenário: ação recusada não avisa
  Dado que o empréstimo de "Dom Casmurro" está atrasado
  Quando tento renová-lo e vejo a recusa
  Então nenhuma mensagem é enfileirada
- Cenário: link abre na comunidade certa
  Dado que estou trabalhando no "Uso pessoal" e recebi o link de um empréstimo de "Condomínio Aurora"
  Quando abro o link
  Então passo a trabalhar em "Condomínio Aurora" e vejo o empréstimo
- Cenário: link aberto sem sessão
  Dado que não estou conectado
  Quando abro o link de um empréstimo recebido pelo WhatsApp
  Então vou para a tela de entrar e, depois de entrar, volto para esse empréstimo, na comunidade dele

### HU37 — Usar o menu pelo WhatsApp

Como quem tem conta e telefone cadastrado, quero mandar uma palavra-chave pelo WhatsApp e receber as opções, para saber o que posso fazer e abrir a tela certa.
Regras relacionadas: RN131, RN132, RN135, RN136, RN137
Critérios de aceite:

- Cenário: ver o menu
  Dado que a conta "ana.souza" tem o telefone "(11) 98888-7777"
  Quando esse número manda "menu"
  Então recebe "Empresta Aí 👋 O que você quer fazer?" com as opções "1 - Quero emprestar", "2 - Quero pegar emprestado", "3 - Quero reservar" e "4 - Quero devolver"
- Cenário: palavra-chave com espaços e maiúsculas
  Quando o número de "ana.souza" manda " Menu "
  Então recebe o menu, como em "MENU"
- Cenário: quero devolver
  Dado que "ana.souza" está com "Dom Casmurro", de "victor", até 30/11/2026
  Quando manda "4"
  Então recebe "Você está com:" e "- Dom Casmurro, de victor, devolver até 30/11/2026" com o link do detalhe em "Peguei emprestado" e "Abra o link para informar a devolução."
- Cenário: nada para devolver
  Dado que "ana.souza" não tem nada em aberto
  Quando manda "4"
  Então recebe "Você não tem nada emprestado em aberto no Empresta Aí."
- Cenário: quero emprestar
  Dado que "victor" tem 3 objetos disponíveis no "Uso pessoal"
  Quando manda "1"
  Então recebe "Uso pessoal: 3 objetos disponíveis para emprestar." com os links de "Emprestei" e "Meus objetos" e "Para registrar, use Novo empréstimo na tela Emprestei."
- Cenário: quero reservar
  Dado que "ana.souza" tem um pedido pendente de "Dom Casmurro", de "victor", em "Condomínio Aurora"
  Quando manda "3"
  Então recebe a explicação de que a reserva é o "Quero pegar" e "Condomínio Aurora — seus pedidos pendentes:" com "- Dom Casmurro, de victor"
- Cenário: convidado não vê a vitrine
  Dado que "ana.souza" é só convidada no uso pessoal de "victor"
  Quando manda "2"
  Então recebe "Você ainda não participa de nenhuma comunidade. Entre no Empresta Aí e peça para participar de uma."
- Cenário: contato sem conta acompanha o que pegou
  Dado que "Bruno Lima" é contato de "victor" no "Condomínio Aurora" e de "carla" no "Condomínio Azul", com o mesmo telefone, sem conta
  E pegou "Dom Casmurro" de "victor", devolver até 22/11/2026, e "Furadeira" de "carla", devolver até 07/11/2026
  Quando o número dele manda "MENU"
  Então recebe "Empresta Aí — o que você pegou emprestado:", o bloco "Condomínio Aurora:" com "- Dom Casmurro, de victor, devolver até 22/11/2026" e o bloco "Condomínio Azul:" com "- Furadeira, de carla, devolver até 07/11/2026"
  E a mensagem termina com "Para devolver ou combinar o prazo, fale com quem emprestou.", o convite para criar a conta e "Para não receber mais avisos, responda SAIR."
- Cenário: contato sem conta e sem nada em aberto
  Dado que "Bruno Lima" é só contato de "victor", com telefone, sem conta e sem empréstimo em aberto
  Quando o número dele manda "MENU"
  Então recebe "O menu do Empresta Aí é para quem tem conta: com ela você cadastra e empresta seus objetos, pede emprestado e reserva o que outras pessoas oferecem.", que continua recebendo os avisos, o endereço de criar conta com "informe este telefone em Minha conta" e "Para não receber mais avisos, responda SAIR."
- Cenário: mensagem comum é ignorada
  Quando o número de "ana.souza" manda "Oi, tudo bem?"
  Então não recebe resposta e nada é gravado
- Cenário: número desconhecido é ignorado
  Dado que o número "(21) 97777-6666" não é de nenhuma conta nem contato
  Quando ele manda "MENU"
  Então não recebe resposta e nada é gravado
- Cenário: número sem o 9º dígito
  Dado que a conta "ana.souza" tem o telefone "(11) 98888-7777"
  Quando a mensagem "MENU" chega do número 55 11 8888-7777
  Então "ana.souza" recebe o menu
- Cenário: sair e voltar
  Dado que "Bruno Lima" recebe avisos de "victor"
  Quando o número dele manda "SAIR"
  Então recebe "Pronto: este número não vai mais receber avisos do Empresta Aí. Para voltar a receber, responda VOLTAR."
  E não recebe mais avisos nem respostas do menu
  E, no contato "Bruno Lima", "victor" vê "Este contato pediu para não receber avisos", sem poder religar
  Quando o número manda "VOLTAR"
  Então recebe "Pronto: este número voltou a receber avisos do Empresta Aí. Para parar, responda SAIR." e volta a receber os avisos

### HU38 — Informar o telefone e ligar os avisos em "Minha conta"

Como quem tem conta, quero informar o meu telefone e escolher se recebo avisos pelo WhatsApp, para receber as mensagens só se eu quiser.
Regras relacionadas: RN129, RN130, RN131
Critérios de aceite:

- Cenário: ligar os avisos
  Dado que abri "Minha conta" pelo cartão da conta no rodapé do menu
  Quando informo o telefone "(11) 98765-4321", marco "Quero receber avisos pelo WhatsApp" e salvo
  Então vejo "Dados salvos" e passo a receber os avisos (RN133)
- Cenário: conta nova não recebe avisos
  Dado que acabei de criar a conta
  Então "Quero receber avisos pelo WhatsApp" está desmarcado
- Cenário: avisos sem telefone
  Quando deixo o telefone em branco, marco os avisos e salvo
  Então vejo "Informe o telefone para receber avisos pelo WhatsApp" e nada é salvo
- Cenário: telefone inválido
  Quando informo o telefone "1234" e salvo
  Então vejo "Telefone inválido" e nada é salvo
- Cenário: telefone de outra conta
  Dado que a conta "victor" tem o telefone "(11) 98765-4321"
  Quando, em outra conta, informo "(11) 8765-4321" (o mesmo número sem o 9º dígito) e salvo
  Então vejo "Este telefone já está em uso por outra conta" e nada é salvo
- Cenário: apagar o telefone
  Dado que tenho telefone e os avisos ligados
  Quando apago o telefone e salvo
  Então os avisos ficam desligados

### HU39 — Demonstrar pelo simulador de mensagens

Como dono do projeto, quero simular as conversas do WhatsApp na minha máquina, para testar e apresentar os avisos e o menu sem chip de testes e sem enviar nada de verdade.
Regras relacionadas: RN135, RN136, RN138, RN139
Critérios de aceite:

- Cenário: abrir o simulador
  Dado que o servidor está no modo simulador
  Quando abro `/simulador`, mesmo sem estar conectado
  Então vejo a faixa "Simulador — nenhuma mensagem real é enviada" e dois aparelhos, cada um com a lista dos telefones cadastrados (contas e contatos)
- Cenário: ver o aviso chegar
  Dado que o aparelho 1 mostra o telefone de "Ana Souza" e o aparelho 2 o de "victor"
  Quando, em outra aba, "victor" registra o empréstimo de "Dom Casmurro" para "Ana Souza"
  Então, em poucos segundos, o aviso aparece na conversa de cada aparelho
- Cenário: usar o menu pelo simulador
  Dado que o aparelho 1 mostra o telefone de "ana.souza"
  Quando toco no atalho "MENU" (ou escrevo "menu" e envio)
  Então a mensagem e a resposta com o menu aparecem na conversa, com os links clicáveis
- Cenário: mensagem comum no simulador
  Quando escrevo "Oi" e envio
  Então nenhuma resposta aparece, como no WhatsApp de verdade (RN135)
- Cenário: simulador fora do modo
  Dado que o servidor está no modo desligado ou waha
  Quando abro `/simulador`
  Então vejo "Simulador desligado. Use WHATSAPP_MODO=simulador no backend."

### HU40 — Alterar a minha senha

Como pessoa com conta, quero trocar a minha senha sem depender da equipe da plataforma, para manter o acesso seguro (por exemplo, se a senha vazou).
Regras relacionadas: RN02, RN140
Critérios de aceite:

- Cenário: trocar a senha
  Dado que estou conectado como "victor" com a senha "senha-forte-10"
  Quando, em "Minha conta", informo a senha atual "senha-forte-10", a nova "senha-nova-123" e a confirmação "senha-nova-123" e escolho "Alterar senha"
  Então vejo "Senha alterada. As outras sessões abertas da sua conta foram encerradas."
  E continuo conectado
  E, ao entrar de novo, só a senha "senha-nova-123" é aceita
- Cenário: outra sessão aberta
  Dado que "victor" também está conectado em outro computador
  Quando troca a senha neste
  Então a sessão do outro computador acaba e volta para a tela de entrar
- Cenário: senha atual errada
  Quando informo a senha atual "errada-123", a nova "curta" e a confirmação "outra"
  Então vejo "Senha atual incorreta", "A senha deve ter pelo menos 8 caracteres" e "As senhas não conferem", e nada muda
- Cenário: nova senha igual à atual
  Quando informo a senha atual correta e a mesma senha como nova
  Então vejo "A nova senha deve ser diferente da atual"

### HU41 — Manter meus dados pessoais

Como pessoa com conta, quero informar meu nome completo, como quero ser chamada e meu CPF, para que quem me empresta objetos veja meu nome do jeito que eu escolhi.
Regras relacionadas: RN141, RN142, RN143
Critérios de aceite:

- Cenário: criar conta com nome completo
  Quando crio a conta com o nome completo "Ana Fulana de Tal", sem apelido
  Então a conta é criada e o meu apelido efetivo é "Ana"
- Cenário: criar conta sem nome completo
  Quando deixo o nome completo vazio
  Então vejo "Informe o nome completo", junto com os outros erros, e nada é salvo
- Cenário: CPF inválido ou repetido
  Quando informo o CPF "111.111.111-11"
  Então vejo "CPF inválido"
  E, com o CPF de outra conta, vejo "Este CPF já está em uso por outra conta"
- Cenário: alterar os dados em "Minha conta"
  Quando mudo o apelido para "Aninha" e salvo
  Então vejo "Dados salvos" e o CPF aparece mascarado, como "***.456.789-**"
- Cenário: o dono vê o nome escolhido
  Dado que "victor" cadastrou o contato "Ana" e "ana" usou o código do convite dele
  E "ana" informou o nome completo "Ana Fulana de Tal" e o apelido "Aninha"
  Quando "victor" abre os contatos e os empréstimos
  Então o contato aparece como "Aninha", e o detalhe mostra "Ana Fulana de Tal" e "cadastrado como Ana"
  E "victor" não vê o e-mail, o telefone nem o CPF da conta de "ana"
- Cenário: ligação desfeita
  Quando "victor" desfaz a ligação do contato
  Então o contato volta a aparecer como "Ana"

### HU42 — Receber lembrete de prazo e de atraso pelo WhatsApp

Como quem pegou emprestado ou como dono, quero receber pelo WhatsApp um lembrete antes do prazo e um aviso se o empréstimo atrasar, para devolver (ou cobrar) a tempo sem precisar abrir o sistema.
Regras relacionadas: RN26, RN28, RN45, RN46, RN129, RN132, RN138, RN145, RN146, RN147, RN150, RN152
Critérios de aceite (todas as horas no horário de Brasília):

- Cenário: lembrete 2 dias antes, às 9h
  Dado que "victor" tem telefone e os avisos ligados
  E "Ana Souza", com "A pessoa concordou em receber avisos pelo WhatsApp" marcado, pegou "Dom Casmurro" de "victor" em 10/11/2026 com data limite quinta 26/11/2026
  Quando a rotina dos lembretes roda em 24/11/2026 às 09:00
  Então "Ana Souza" recebe "Lembrete: Dom Casmurro, que victor te emprestou, vence em 2 dias (26/11/2026)."
  E "victor" recebe "Lembrete: o empréstimo de Dom Casmurro para Ana Souza vence em 2 dias (26/11/2026)." com o link do empréstimo
- Cenário: fora da janela de horário
  Dado o mesmo empréstimo
  Quando a rotina roda em 24/11/2026 às 08:59, ou às 20:00
  Então nenhum lembrete é gerado
- Cenário: o lembrete não se repete
  Dado que o lembrete de "Dom Casmurro" foi gerado em 24/11/2026 às 09:00
  Quando a rotina roda de novo às 09:10 e em 25/11/2026 às 09:00
  Então nenhum novo lembrete de prazo é gerado
- Cenário: empréstimo registrado no dia
  Dado que "victor" registra em 24/11/2026 um empréstimo com data limite 26/11/2026
  Quando a rotina roda em 24/11/2026 às 10:00
  Então nenhum lembrete é gerado, porque o aviso do registro já trouxe a data
  E em 25/11/2026 às 09:00 sai o lembrete com "vence amanhã (26/11/2026)"
- Cenário: renovação gera um novo lembrete
  Dado que o lembrete de "Dom Casmurro" foi gerado em 24/11/2026
  Quando "victor" renova o empréstimo em 25/11/2026 até quinta 03/12/2026
  Então em 01/12/2026 às 09:00 sai o lembrete com "vence em 2 dias (03/12/2026)"
- Cenário: avisos de atraso no 1º, no 4º e no 7º dia
  Dado que "Dom Casmurro", com data limite quinta 26/11/2026, não foi devolvido
  Quando a rotina roda às 09:00 de 27/11/2026
  Então "Ana Souza" recebe "Dom Casmurro, que victor te emprestou, está atrasado há 1 dia. Combine a devolução com victor."
  E "victor" recebe "Dom Casmurro com Ana Souza está atrasado há 1 dia." com o link do empréstimo
  E em 30/11/2026 sai o aviso com "atrasado há 4 dias", e em 03/12/2026 o com "atrasado há 7 dias"
  E de 04/12/2026 em diante nenhum outro aviso de atraso é gerado
- Cenário: os avisos param quando o empréstimo é encerrado
  Dado que o 1º aviso de atraso saiu em 27/11/2026
  Quando "victor" registra a devolução em 29/11/2026
  Então em 30/11/2026 nenhum aviso de atraso é gerado
- Cenário: API desligada no dia do aviso
  Dado que a API ficou desligada o dia 27/11/2026 inteiro
  Quando ela volta em 28/11/2026 e a rotina roda às 10:00
  Então o 1º aviso de atraso sai uma vez só, com "atrasado há 2 dias"
  E em 30/11/2026 sai o 2º aviso
- Cenário: tolerância do fim de semana
  Dado um empréstimo com data limite sábado 28/11/2026, com vencimento efetivo segunda 30/11/2026
  Quando a rotina roda em 26/11/2026 às 09:00
  Então sai o lembrete com "vence em 2 dias (28/11/2026)"
  E em 29/11/2026 e em 30/11/2026 nenhum aviso de atraso é gerado
  E em 01/12/2026 às 09:00 sai o aviso com "atrasado há 1 dia"
- Cenário: quem não concordou ou respondeu SAIR
  Dado que o contato "Bruno Lima" está com "A pessoa concordou em receber avisos pelo WhatsApp" desmarcado, ou o número dele respondeu SAIR
  Quando chega o dia do lembrete de um empréstimo dele
  Então "Bruno Lima" não recebe nada
  E "victor" recebe o lembrete dele normalmente
  E, se o consentimento for marcado depois, aquele lembrete não é mandado a "Bruno Lima"
- Cenário: aviso de atraso perdido fora da faixa
  Dado que "Dom Casmurro", com data limite quinta 26/11/2026, recebeu o 1º aviso de atraso em 27/11/2026
  E a API ficou desligada de 28/11/2026 a 05/12/2026
  Quando ela volta em 06/12/2026 (10º dia de atraso) e a rotina roda às 09:00
  Então nenhum aviso de atraso é gerado
- Cenário: canal fora do ar não muda o empréstimo
  Dado que o WAHA não responde quando o lembrete é gerado
  Então o empréstimo continua como estava
  E o lembrete aparece em "Avisos pelo WhatsApp" do empréstimo como "Aguardando" até o canal voltar, e então é enviado
- Cenário: servidor com o WhatsApp desligado
  Dado que o servidor está no modo desligado
  Quando a rotina roda em 24/11/2026 às 09:00
  Então nenhum lembrete é gerado

### HU43 — Conhecer o sistema pela tela "Sobre"

Como qualquer pessoa com conta, quero uma tela que resuma o que o Empresta Aí faz e me guie nos primeiros passos, para aprender a usar o sistema sem ajuda de ninguém.
Regras relacionadas: nenhuma regra nova (D91); a tela resume as regras das outras histórias e reaproveita a legenda das situações (D85)
Critérios de aceite:

- Cenário: abrir pelo menu
  Dado que estou conectado
  Quando escolho "Sobre" no menu lateral, depois de "Minhas comunidades"
  Então vejo os cartões "O que é o Empresta Aí", "O que dá para fazer", "Guia rápido", "Situações do empréstimo", "Avisos pelo WhatsApp" e "Sobre o projeto"
- Cenário: sem comunidade
  Dado que a minha conta não participa de nenhuma comunidade, ou é só convidada
  Quando abro "Sobre"
  Então a tela abre normalmente, com o mesmo conteúdo
- Cenário: o que dá para fazer, por perfil
  Quando leio "O que dá para fazer"
  Então vejo o que fazem o dono de objetos, quem pega emprestado, o administrador da comunidade e o administrador da plataforma
  E cada item leva à tela correspondente quando a minha conta tem acesso a ela, e aparece só como texto quando não tem
- Cenário: guia rápido
  Quando leio "Guia rápido"
  Então vejo os passos numerados: criar ou entrar numa comunidade, cadastrar um objeto, cadastrar um contato (ou convidar), registrar o empréstimo, acompanhar no Início e registrar a devolução
  E o caminho de quem pede: ver os objetos da comunidade, tocar em "Quero pegar" e, quando o dono aprova, o empréstimo começa
- Cenário: avisos pelo WhatsApp
  Quando leio "Avisos pelo WhatsApp"
  Então vejo o que chega (registro, renovação, devolução, pedidos, lembrete 2 dias antes do prazo e aviso de atraso, das 9h às 20h), que os avisos se ligam em "Minha conta", as palavras MENU, SAIR e VOLTAR e que um contato só recebe se concordou

## 7. Estados do empréstimo

Os estados Ativo e Atrasado são calculados a partir do momento atual (horário de Brasília) e do vencimento efetivo. Devolvido, Não devolvido e Cancelado são estados finais gravados pelo dono.

| Estado atual | Evento | Próximo estado | Regra |
| --- | --- | --- | --- |
| (nenhum) | Registrar empréstimo com vencimento efetivo ainda não passado | Ativo | RN13–RN18, RN26 |
| (nenhum) | Registrar empréstimo retroativo com vencimento efetivo já passado | Atrasado | RN15, RN27 |
| (nenhum) | Registrar empréstimo para contato com atraso | Recusado | RN20 |
| (nenhum) | Registrar empréstimo retroativo com data anterior à última devolução do objeto | Recusado | RN16 |
| Ativo | Passam as 23:59 do vencimento efetivo sem encerramento | Atrasado | RN24, RN26, RN27 |
| Ativo | Renovar | Ativo (nova data limite) | RN29–RN31 |
| Atrasado | Renovar | Sem mudança (renovação recusada) | RN29 |
| Ativo | Registrar devolução | Devolvido | RN32–RN35 |
| Atrasado | Registrar devolução | Devolvido (com atraso) | RN32–RN36 |
| Ativo / Atrasado | Quem pegou emprestado informa a devolução, com foto | Sem mudança (aviso pendente; a situação continua calculada) | RN89, RN90 |
| Ativo / Atrasado com aviso pendente | Dono confirma a devolução informada | Devolvido (atraso contado até a data informada) | RN91, RN36 |
| Ativo / Atrasado com aviso pendente | Dono recusa o aviso | Sem mudança (o aviso é descartado) | RN92 |
| Ativo / Atrasado | Registrar perda ou não devolução | Não devolvido | RN38–RN41 |
| Ativo / Atrasado / Devolvido / Não devolvido | Dono cancela o empréstimo e confirma | Cancelado | RN60, RN61, RN118 |
| Cancelado | Qualquer evento | Sem mudança (estado final; só aparece no histórico e no filtro "Cancelado") | RN118 |
| Devolvido / Não devolvido | Qualquer evento, exceto o cancelamento | Sem mudança (estado final) | RN29, RN32, RN38 |

Correspondência com o filtro da lista (RN42): Ativo → Vigente; Atrasado → Atrasado; Devolvido e Não devolvido → Encerrado; Cancelado → Cancelado (desmarcado por padrão, RN118).

A devolução informada (RN89, RN90) não é um estado: é um aviso que fica junto do empréstimo em aberto até o dono confirmar ou recusar. Enquanto ele está pendente, o empréstimo pode passar de Ativo a Atrasado como qualquer outro; na confirmação, porém, os dias de atraso são contados até a data informada (RN91). O registro de não devolução e o cancelamento descartam o aviso pendente.

Exemplos de vencimento efetivo (RN26):

| Data limite | Situação dos dias seguintes | Vencimento efetivo |
| --- | --- | --- |
| Terça 17/11/2026 | Quarta é dia útil | Terça 17/11/2026, 23:59 |
| Sexta 06/11/2026 | Sábado e domingo não são úteis | Segunda 09/11/2026, 23:59 |
| Quinta 19/11/2026 | Sexta 20/11 é feriado, depois fim de semana | Segunda 23/11/2026, 23:59 |
| Domingo 15/11/2026 | A própria data limite não é útil | Segunda 16/11/2026, 23:59 |
| Quinta 02/04/2026 | Sexta 03/04 é Sexta-feira Santa (feriado móvel), depois fim de semana | Segunda 06/04/2026, 23:59 |
| Sexta 13/02/2026 | Fim de semana, depois segunda 16/02 e terça 17/02 de Carnaval (na lista pela sugestão) | Quarta 18/02/2026 (Cinzas), 23:59 |
| Quarta 03/06/2026 | Quinta 04/06 é Corpus Christi (marcado na sugestão); sexta é dia útil | Sexta 05/06/2026, 23:59 |

Os dois últimos exemplos usam a sugestão inicial da RN58; se o dono mudar a configuração, o vencimento efetivo muda junto (HU16).

**Situação da mensagem do WhatsApp** (saída; RN138, RN148, RN149). Na tela, Pendente aparece como "Aguardando" e Falhou como "Não entregue" (RN150).

| Situação atual | Evento | Próxima situação | Regra |
| --- | --- | --- | --- |
| (nenhuma) | Ação avisada, lembrete gerado ou palavra-chave respondida | Pendente | RN133, RN138, RN147 |
| Pendente | O WAHA aceita a mensagem | Enviada | RN138 |
| Pendente | Erro do WAHA, com o canal no ar, na 1ª ou na 2ª tentativa | Pendente (nova tentativa em 30 segundos ou 2 minutos) | RN138 |
| Pendente | Erro do WAHA, com o canal no ar, na 3ª tentativa | Falhou | RN138 |
| Pendente | Destino fora da lista, número sem WhatsApp ou número conectado | Falhou (na hora) | RN138, RN148, D75 |
| Pendente | Canal fora do ar (inclusive o WAHA sem resposta), pausado ou limite por número | Pendente (sem gastar tentativa) | RN148, RN149 |
| Enviada / Falhou | Passam 90 dias | Apagada | RN151 |

## 8. Modelo de dados

**Conta**

| Atributo | Tipo | Obrigatório | Observação |
| --- | --- | --- | --- |
| id | identificador | sim | gerado pelo sistema |
| email | texto | sim | único, RN02 |
| username | texto (3–30) | sim | nome de usuário; único sem diferenciar maiúsculas (RN74) |
| senha | texto | sim | mínimo de 8 caracteres (RN02); guardada de forma cifrada, nunca em texto puro |
| administrador_plataforma | booleano | sim | começa falso; verdadeiro para a equipe de TI (RN98, RN106). *(Substitui o antigo perfil, RN63)* |
| ativa | booleano | sim | começa ativa; conta desativada não entra (RN66) |
| telefone | texto | não | só dígitos, com DDI (ex.: 5511987654321); único entre as contas, com e sem o 9º dígito (RN130, RN131) |
| avisos_whatsapp | booleano | sim | começa falso; só recebe avisos com telefone e a escolha ligada (RN129) |
| criado_em | data e hora | sim | gerado pelo sistema |

**Comunidade** (RN96)

| Atributo | Tipo | Obrigatório | Observação |
| --- | --- | --- | --- |
| id | identificador | sim | gerado pelo sistema |
| nome | texto | sim | único sem diferenciar maiúsculas (RN96) |
| ativa | booleano | sim | começa ativa; comunidade desativada não aceita entrada nem pedidos (RN96) |
| pessoal | booleano | sim | começa falso; verdadeiro no uso pessoal (RN119) |
| dono_pessoal_id | referência a Conta | não | só no uso pessoal: a conta dona dele; uma por conta, e some junto com a conta (RN119). O nome gravado é "Uso pessoal de <nome de usuário>" (RN121) |
| criado_em | data e hora | sim | gerado pelo sistema |

**Participação** (RN97)

| Atributo | Tipo | Obrigatório | Observação |
| --- | --- | --- | --- |
| conta_id | referência a Conta | sim | única por conta e comunidade |
| comunidade_id | referência a Comunidade | sim | |
| papel | enumeração | sim | Administrador ou Membro (RN98) |
| situacao | enumeração | sim | Pendente, Aprovada ou Suspensa (RN97) |
| carnaval_nao_util | booleano | sim | RN57; começa marcado (RN58); por comunidade |
| cinzas_nao_util | booleano | sim | RN57; começa desmarcado (RN58); por comunidade |
| corpus_christi_nao_util | booleano | sim | RN57; começa marcado (RN58); por comunidade |
| pedido_em | data e hora | sim | |
| decidido_em | data e hora | não | quando foi aprovada, recusada ou suspensa |
| decidido_por | referência a Conta | não | quem decidiu (RN100, RN101) |

**Fora do RLS, com só identificadores** (RN99, D68): três tabelas ajudam a achar o convidado e o código sem saber a comunidade. Não guardam nenhum dado do dono e são mantidas por gatilhos nas tabelas de origem.

**Ligação do convidado** (RN123)

| Atributo | Tipo | Obrigatório | Observação |
| --- | --- | --- | --- |
| contato_id | identificador | sim | chave; espelha a ligação do contato (RN82) e some quando a ligação é desfeita ou o contato excluído (RN83, RN125) |
| conta_id | referência a Conta | sim | a conta ligada; some junto com a conta |
| comunidade_id | referência a Comunidade | sim | a comunidade do contato |
| ligado_em | data e hora | sim | gerado pelo sistema |

**Índice de convites** (RN127)

| Atributo | Tipo | Obrigatório | Observação |
| --- | --- | --- | --- |
| codigo | texto (8) | sim | chave; espelha o convite do contato (RN81), para achar a comunidade pelo código |
| comunidade_id | referência a Comunidade | sim | |
| contato_id | identificador | sim | único; o espelho some com o convite (usado, trocado, apagado) |

**Tentativa de código sem comunidade** (RN85, RN127)

| Atributo | Tipo | Obrigatório | Observação |
| --- | --- | --- | --- |
| id | identificador | sim | |
| conta_id | referência a Conta | não | conta que informou o código |
| ip | texto | não | endereço de rede de quem informou (também na criação de conta com código, RN126) |
| em | data e hora | sim | tentativas com mais de 1 hora são apagadas |

**Fora do RLS, para o WhatsApp** (D76): estas tabelas guardam as mensagens, acham quem escreve pelo telefone, sem saber a comunidade, e controlam os lembretes e o canal (D86). Só o backend as lê. Prazos de guarda na RN151.

**Mensagem do WhatsApp** (RN135, RN138, RN150, RN151)

| Atributo | Tipo | Obrigatório | Observação |
| --- | --- | --- | --- |
| id | identificador | sim | em ordem de criação |
| telefone | texto | sim | normalizado (RN131) |
| texto | texto | sim | |
| direcao | enumeração | sim | saída (aviso ou resposta) ou entrada (palavra-chave recebida, RN135) |
| evento | texto | sim | motivo (ex.: emprestimo_registrado, menu, sair) |
| situacao | enumeração | sim | Pendente, Enviada ou Falhou (saída); Recebida (entrada) |
| tentativas | inteiro | sim | até 3 (RN138); canal fora do ar, pausa e limite por número não gastam (RN148, RN149) |
| proxima_tentativa_em | data e hora | sim | começa no momento da criação; adiada pelas esperas entre tentativas (RN138) e pelo limite por número (RN148) |
| emprestimo_id | identificador | não | empréstimo do aviso ou do lembrete, sem referência (tabela fora do RLS); vazio nas respostas do menu e nos pedidos sem empréstimo (RN150) |
| papel | texto | não | quem recebe: dono, quem_pegou ou quem_pediu; vazio nas respostas do menu (RN150) |
| erro | texto | não | último erro do envio |
| criada_em | data e hora | sim | gerado pelo sistema |
| enviada_em | data e hora | não | |

Mensagens com mais de 90 dias são apagadas, menos as Pendentes (RN151).

**Descadastro do WhatsApp** (RN132)

| Atributo | Tipo | Obrigatório | Observação |
| --- | --- | --- | --- |
| telefone | texto | sim | chave; normalizado; apagado só pelo VOLTAR do próprio número |
| em | data e hora | sim | gerado pelo sistema |

**Telefone do contato** (D76)

| Atributo | Tipo | Obrigatório | Observação |
| --- | --- | --- | --- |
| contato_id | identificador | sim | chave; espelha o telefone do contato, mantido por gatilho (some sem telefone ou com o contato) |
| comunidade_id | referência a Comunidade | sim | a comunidade do contato |
| conta_id | referência a Conta | sim | o dono do contato |
| telefone | texto | sim | normalizado (RN131) |

**Lembrete gerado** (RN145–RN147, D86)

| Atributo | Tipo | Obrigatório | Observação |
| --- | --- | --- | --- |
| emprestimo_id | identificador | sim | sem referência (tabela fora do RLS) |
| tipo | enumeração | sim | prazo_proximo ou atraso |
| data_limite | data | sim | a data limite vigente quando o lembrete foi gerado; renovar permite um novo lembrete (RN145) |
| numero | inteiro | sim | 1 no prazo próximo; 1, 2 ou 3 no atraso (RN146) |
| gerado_em | data e hora | sim | gerado pelo sistema; apagado após 90 dias (RN151) |

Chave: empréstimo, tipo, data limite e número; é ela que impede gerar o mesmo lembrete duas vezes (RN147).

**Situação do canal do WhatsApp** (RN148, RN149)

| Atributo | Tipo | Obrigatório | Observação |
| --- | --- | --- | --- |
| id | inteiro | sim | sempre 1: uma linha só |
| situacao | texto | sim | situação da sessão no WAHA (WORKING, STOPPED, FAILED, SCAN_QR_CODE...) ou INDISPONIVEL (o WAHA não respondeu); começa "desconhecida", que conta como no ar |
| pausado_ate | data e hora | não | bloqueio do WhatsApp (429, 463, 475): nada é enviado até lá (RN148) |
| atualizado_em | data e hora | sim | última mudança |

**Mensagem recebida já tratada** (RN153)

| Atributo | Tipo | Obrigatório | Observação |
| --- | --- | --- | --- |
| id | texto | sim | chave; identificador da mensagem no WAHA, sem telefone nem texto; gravado mesmo para as mensagens ignoradas |
| em | data e hora | sim | gerado pelo sistema; apagado após 7 dias (RN151) |

**Isolamento:** todas as tabelas de dados abaixo (objeto, foto do objeto, contato, convite, empréstimo, renovação, aviso de devolução, foto da devolução, pedido de empréstimo, tentativa de código, data não útil, ajustes e datas editadas de ponto facultativo e permissões) têm também `comunidade_id` (obrigatório, referência a Comunidade) e política de Row-Level Security (RN99). Conta, Comunidade e Participação ficam fora do RLS e são filtradas no código.

**Objeto**

| Atributo | Tipo | Obrigatório | Observação |
| --- | --- | --- | --- |
| id | identificador | sim | gerado pelo sistema |
| conta_id | referência a Conta | sim | dono do objeto, RN03 |
| nome | texto (1–100) | sim | RN06 |
| categoria | enumeração | sim | RN07 |
| estado_conservacao | enumeração | sim | RN08; atualizado na devolução (RN35) |
| observacao | texto (até 500) | não | detalhes técnicos, RN95 |
| criado_em | data e hora | sim | gerado pelo sistema |
| atualizado_em | data e hora | sim | gerado pelo sistema |

O status (Disponível/Emprestado/Extraviado) não é gravado: é calculado pela RN10.

**Foto do objeto** (RN79)

| Atributo | Tipo | Obrigatório | Observação |
| --- | --- | --- | --- |
| objeto_id | referência a Objeto | sim | uma foto por objeto; excluída junto com o objeto |
| conteudo | imagem (WebP) | sim | já reduzida e sem metadados |
| largura | inteiro | sim | em pixels, até 1024 |
| altura | inteiro | sim | em pixels, até 1024 |
| atualizada_em | data e hora | sim | muda a cada troca da foto |

**Contato**

| Atributo | Tipo | Obrigatório | Observação |
| --- | --- | --- | --- |
| id | identificador | sim | gerado pelo sistema |
| conta_id | referência a Conta | sim | RN03 |
| nome | texto (1–100) | sim | RN12 |
| telefone | texto | não | formato validado se informado |
| email | texto | não | formato validado se informado |
| observacao | texto (até 500) | não | |
| conta_ligada_id | referência a Conta | não | conta de quem pegou emprestado, ligada pelo convite (RN82); vazia sem ligação ou depois de desfeita (RN83). Na mesma conta de dono, cada conta ligada aparece em no máximo um contato |
| avisar_whatsapp | booleano | sim | "A pessoa concordou em receber avisos pelo WhatsApp"; começa falso (RN152; até 22/12/2026 começava verdadeiro, e os contatos antigos mantêm o valor); vale só sem conta ligada (RN129); o descadastro do número prevalece (RN132) |

**Convite do contato** (RN81)

| Atributo | Tipo | Obrigatório | Observação |
| --- | --- | --- | --- |
| contato_id | referência a Contato | sim | um convite por contato; gerar de novo troca o código; excluído junto com o contato |
| codigo | texto (8) | sim | único; sem hífen (exibido XXXX-XXXX) |
| expira_em | data e hora | sim | 7 dias depois da geração |
| criado_em | data e hora | sim | gerado pelo sistema |

O convite é apagado quando é usado (RN82) ou quando a ligação é desfeita (RN83).

**Tentativa de código inválido** (RN85)

| Atributo | Tipo | Obrigatório | Observação |
| --- | --- | --- | --- |
| id | identificador | sim | |
| conta_id | referência a Conta | não | conta que informou o código |
| ip | texto | não | endereço de rede de quem informou o código; as tentativas feitas sem comunidade conhecida ("Tenho um código" sem comunidade e criar conta com código) ficam na tabela fora do RLS, acima |
| em | data e hora | sim | tentativas com mais de 1 hora são apagadas |

**Empréstimo**

| Atributo | Tipo | Obrigatório | Observação |
| --- | --- | --- | --- |
| id | identificador | sim | gerado pelo sistema |
| objeto_id | referência a Objeto | sim | |
| contato_id | referência a Contato | não | obrigatório no registro; fica vazio se o contato for excluído (RN54) |
| data_emprestimo | data | sim | RN15, RN16 |
| prazo_dias | inteiro (≥ 1) | sim | prazo original, RN17 |
| data_limite | data | sim | calculada (RN18), atualizada nas renovações (RN30) |
| estado_conservacao_saida | enumeração | sim | cópia do estado do objeto na saída, RN19 |
| observacao | texto (até 500) | não | editável enquanto em aberto, RN21; apagada se o contato for excluído (RN55) |
| encerramento | enumeração (Devolvido, Não devolvido) | não | vazio enquanto o empréstimo está em aberto |
| data_devolucao | data | não | obrigatória se encerramento = Devolvido (RN33, RN34) |
| estado_conservacao_retorno | enumeração | não | obrigatório se encerramento = Devolvido (RN33) |
| solicitada_pelo_dono | booleano | não | só na devolução, RN37 |
| justificativa_devolucao | texto (5–500) | não | obrigatória se solicitada_pelo_dono = sim (RN37); apagada se o contato for excluído (RN55) |
| data_prevista_devolucao | data | não | obrigatória se encerramento = Não devolvido (RN39, RN40) |
| motivo_nao_devolucao | texto (5–500) | não | obrigatório se encerramento = Não devolvido (RN39); apagado se o contato for excluído (RN55) |
| dias_atraso_devolucao | inteiro (≥ 0) | não | gravado no registro da devolução (RN36); não muda se a configuração de pontos facultativos mudar (RN59) |
| encerrado_em | data e hora | não | momento em que o dono registrou o encerramento |
| cancelado_em | data e hora | não | momento do cancelamento (RN60); vazio = não cancelado. Empréstimo cancelado deixa de contar para tudo (RN61, RN118) |
| cancelado_por | referência a Conta | não | conta de quem cancelou (RN60) |

Valores calculados, não gravados: vencimento efetivo (RN26), situação (se `cancelado_em` estiver preenchido, Cancelado; se `encerramento` estiver preenchido, vale o seu valor; senão, Atrasado se o vencimento efetivo já passou; senão, Ativo), dias faltantes (RN23), dias de atraso de empréstimo em aberto (RN28), tempo emprestado (RN52) e prazo próximo (RN45).

**Pedido de empréstimo** (RN112–RN117)

| Atributo | Tipo | Obrigatório | Observação |
| --- | --- | --- | --- |
| id | identificador | sim | gerado pelo sistema |
| comunidade_id | referência a Comunidade | sim | RN99; o pedido é da mesma comunidade do objeto; com Row-Level Security |
| objeto_id | referência a Objeto | sim | excluído junto com o objeto |
| conta_id | referência a Conta | sim | quem pede |
| situacao | enumeração | sim | Pendente, Aprovado, Recusado ou Cancelado; começa Pendente (RN112) |
| pedido_em | data e hora | sim | gerado pelo sistema |
| respondido_em | data e hora | não | quando foi aprovado, recusado ou cancelado |
| emprestimo_id | referência a Empréstimo | não | o empréstimo criado na aprovação ou registrado depois (RN117, RN144) |

No máximo um pedido Pendente por objeto e conta (RN113). Aprovar cria o empréstimo (RN117, RN144).

**Renovação**

| Atributo | Tipo | Obrigatório | Observação |
| --- | --- | --- | --- |
| id | identificador | sim | |
| emprestimo_id | referência a Empréstimo | sim | |
| data_renovacao | data | sim | dia em que a renovação foi feita |
| dias_adicionais | inteiro (≥ 1) | sim | RN30 |
| data_limite_anterior | data | sim | RN31 |
| data_limite_nova | data | sim | RN31 |

**Aviso de devolução** (RN89–RN92)

| Atributo | Tipo | Obrigatório | Observação |
| --- | --- | --- | --- |
| emprestimo_id | referência a Empréstimo | sim | no máximo um aviso por empréstimo; guardado com o empréstimo, mesmo cancelado (RN60) |
| data_devolucao | data | sim | data informada (RN89); usada na confirmação (RN91) |
| comentario | texto (até 500) | não | |
| foto | imagem (WebP) | não | obrigatória ao informar, tratada como na RN79; apagada na recusa |
| informado_por | referência a Conta | não | conta de quem informou |
| informado_em | data e hora | sim | |
| recusado_em | data e hora | não | preenchido na recusa (RN92), para avisar quem informou; um novo aviso o limpa |

O aviso é apagado quando o empréstimo é encerrado (devolução confirmada ou não devolução).

**Foto da devolução** (RN91, RN93)

| Atributo | Tipo | Obrigatório | Observação |
| --- | --- | --- | --- |
| emprestimo_id | referência a Empréstimo | sim | uma foto por empréstimo; guardada com o empréstimo, mesmo cancelado (RN60) |
| conteudo | imagem (WebP) | sim | a do aviso, na confirmação, ou a anexada pelo dono; tratada como na RN79 |
| atualizada_em | data e hora | sim | |

**Permissão do papel (por comunidade)** (RN68)

| Atributo | Tipo | Obrigatório | Observação |
| --- | --- | --- | --- |
| comunidade_id | referência a Comunidade | sim | cada comunidade tem as suas (RN68, RN99) |
| papel | enumeração | sim | Administrador ou Membro |
| acao | enumeração | sim | uma das ações da RN68; uma linha por ação |
| permitida | booleano | sim | começa permitida (RN69) |

**Outra data não útil** (RN78)

| Atributo | Tipo | Obrigatório | Observação |
| --- | --- | --- | --- |
| id | identificador | sim | |
| conta_id | referência a Conta | sim | RN03 |
| data | data | sim | data inicial (ou a única) |
| data_fim | data | não | data final do período, posterior à data; vazia = um dia só. Período de até 60 dias; nenhum dia em duas datas ou períodos da conta (RN78) |
| nome | texto (até 60) | sim | nome do feriado |
| justificativa | texto (até 200) | não | |

**Ajuste de ponto facultativo** (RN57)

| Atributo | Tipo | Obrigatório | Observação |
| --- | --- | --- | --- |
| conta_id | referência a Conta | sim | RN03 |
| ponto | enumeração | sim | Carnaval, Quarta-feira de Cinzas ou Corpus Christi |
| nome | texto (até 60) | sim | vale todo ano |
| justificativa | texto (até 200) | não | vale todo ano |

**Datas editadas de ponto facultativo** (RN57)

| Atributo | Tipo | Obrigatório | Observação |
| --- | --- | --- | --- |
| conta_id | referência a Conta | sim | RN03 |
| ponto | enumeração | sim | |
| ano | inteiro | sim | as datas valem só nesse ano |
| datas | lista de datas (1 ou 2) | sim | sem linha para o ano, valem as calculadas (RN25) |

**Não gravados:** os feriados nacionais e as datas dos pontos facultativos são calculados pelo sistema (RN25); ficam gravados só a escolha do dono (na Participação, por comunidade), os ajustes que ele faz nos pontos (RN57) e as outras datas não úteis que ele cadastra (RN78); o painel é calculado a partir dos empréstimos em aberto (RN44); o histórico é a consulta dos empréstimos de um objeto (RN50).

**Relacionamentos**

- Objeto 1 — 0..1 Foto do objeto (RN79)
- Conta 1 — N Participação N — 1 Comunidade (RN97); Comunidade 1 — N todos os dados (objeto, contato, empréstimo etc., RN99); Participação 1 — N Objeto e Contato do membro naquela comunidade; Conta 1 — N Outra data não útil e Ajuste e Datas editadas de ponto facultativo, sempre dentro de uma comunidade (RN57, RN78)
- Empréstimo: objeto e contato sempre da mesma conta e da mesma comunidade (RN73)
- Permissão do papel: uma por comunidade, papel e ação (RN68); comunidade nova recebe os padrões (RN96)
- Objeto 1 — N Empréstimo (no máximo 1 em aberto, RN05)
- Contato 1 — N Empréstimo
- Contato 1 — 0..1 Convite do contato (RN81), espelhado no Índice de convites (RN127); Contato ligado 1 — 0..1 Ligação do convidado (RN123)
- Conta 1 — 0..1 Comunidade pessoal, por `dono_pessoal_id` (RN119)
- Contato com telefone 1 — 1 Telefone do contato (D76); Mensagem do WhatsApp e Descadastro ligam-se à Conta e ao Contato só pelo telefone normalizado (RN131, RN132)
- Empréstimo 1 — N Lembrete gerado e 1 — N Mensagem do WhatsApp, ligados só pelo identificador do empréstimo, sem referência (RN147, RN150)
- Conta (de quem pegou emprestado) 0..1 — N Contato ligado (RN82): um contato liga a no máximo uma conta; uma conta liga a contatos de vários donos, no máximo um de cada
- Empréstimo 1 — N Renovação (as renovações ficam guardadas com o empréstimo, mesmo cancelado, RN60)
- Objeto 1 — N Pedido de empréstimo N — 1 Conta (quem pede); Pedido 0..1 — 0..1 Empréstimo: aprovar cria o empréstimo (RN117, RN144)
- Empréstimo 1 — 0..1 Aviso de devolução (RN89) e 1 — 0..1 Foto da devolução (RN93), guardados com o empréstimo

## 9. Casos de borda e erros

| Situação | Comportamento esperado | Regra |
| --- | --- | --- |
| Acessar uma tela de dados sem login (ex.: pelo endereço da lista de objetos) | Redireciona para a tela de entrar | RN01 |
| Cadastrar conta com e-mail já usado | "Já existe uma conta com este e-mail" | RN02 |
| Cadastrar conta com nome de usuário já usado, mesmo com outras maiúsculas | "Já existe uma conta com este nome de usuário" | RN74 |
| Entrar com e-mail ou nome de usuário inexistente, ou senha errada | "Usuário ou senha incorretos" | RN04 |
| 60 minutos sem nenhuma ação, com a tela aberta | Volta para a tela de entrar: "Sua sessão expirou. Entre novamente" | RN76 |
| Pedido enviado com sessão vencida (ex.: tela aberta em outra aba) | Recusado, nada é salvo, e a tela volta para a de entrar | RN76 |
| Visitante tenta escolher o papel ou mandar tipo ou perfil no cadastro (ex.: chamando o servidor direto) | Recusado com "Dados inválidos"; a conta criada pelo visitante para entrar numa comunidade é sempre Membro, com participação pendente (o código de convite só vale no modo próprio, RN126) | RN77, RN126 |
| Criar conta sem comunidade, ou com comunidade inexistente ou desativada | "Escolha a comunidade", junto com os outros erros de preenchimento; nada é salvo | RN77 |
| Entrar com conta que só tem participação pendente, sem uso pessoal nem acesso de convidado | "Seu cadastro ainda está aguardando aprovação"; não entra | RN77, RN100, RN128 |
| Entrar sem nenhuma participação ativa (recusadas, suspensas ou em comunidades desativadas), sem uso pessoal nem acesso de convidado | Entra só na tela "Participar de uma comunidade", com a busca, "Usar só para os meus empréstimos" e "Tenho um código" | RN77, RN103, RN120, RN127 |
| Criar conta com a confirmação diferente da senha | "As senhas não conferem" | RN77 |
| Entrar com conta desativada e senha correta | "Conta desativada. Fale com o administrador do sistema" | RN66 |
| Conta desativada enquanto estava conectada | Perde o acesso na próxima ação e volta para a tela de entrar | RN66 |
| Desativar ou rebaixar o último administrador da plataforma ativo | "É preciso manter pelo menos um administrador da plataforma ativo" | RN67, RN106 |
| Suspender, rebaixar ou remover o último administrador aprovado de uma comunidade | "É preciso manter pelo menos um administrador na comunidade" | RN101 |
| Recusar participação que não está pendente | "Só é possível recusar cadastros pendentes" | RN100 |
| Pedir participação numa comunidade em que está suspenso | "Sua participação nesta comunidade está suspensa. Fale com o administrador da comunidade" | RN101, RN103 |
| Pedir participação sem comunidade, com comunidade inexistente ou desativada | "Escolha a comunidade" | RN103 |
| Criar comunidade sem nome, ou com nome já usado (mesmo com outras maiúsculas) | "Informe o nome da comunidade"; "Já existe uma comunidade com este nome" | RN96 |
| Indicar como administrador uma conta que não existe | "Conta não encontrada" | RN104 |
| Pedido de dados sem comunidade, ou com comunidade em que a conta está pendente, suspensa, não participa ou que foi desativada (ex.: cabeçalho forjado) | "Você não tem permissão para esta ação"; não revela se a comunidade existe. Vale também para o uso pessoal de outra conta, mesmo para a plataforma (RN122) | RN99, RN122 |
| Id de objeto, contato, empréstimo, foto ou data de outra comunidade, estando em outra | Tratado como inexistente; nada muda na outra comunidade | RN99 |
| `?conta=` de uma conta que não participa da comunidade do pedido | "Conta não encontrada" | RN72, RN99 |
| Consulta ao banco sem filtro de comunidade (ex.: um filtro esquecido numa rota nova) | Só volta a comunidade do pedido; sem comunidade definida, nenhuma linha | RN99 |
| Administrador da plataforma cadastra dado numa comunidade em que não participa, sem escolher a conta | "Escolha a conta em que vai trabalhar" | RN105 |
| Administrador de uma comunidade tenta desativar a conta de um membro ou trocar a senha | "Você não tem permissão para esta ação" | RN64 |
| Código de convite de outra comunidade | *(Revisto.)* Vale: o sistema acha a comunidade pelo código, e a conta passa a ser convidada nela (ou só ligada, se já é membro) | RN107, RN127 |
| Suspender o membro | Objetos, contatos e empréstimos dele ficam guardados e voltam com a reativação | RN101 |
| Dono faz ação sem permissão (ex.: pedido enviado direto ao servidor) | "Você não tem permissão para esta ação"; nada é salvo | RN71 |
| Permissão retirada enquanto o dono está com a tela aberta | O pedido seguinte é recusado com "Você não tem permissão para esta ação" | RN69, RN71 |
| Dono tenta ver dados de outra conta (ex.: pelo endereço de um objeto de outra conta) | Tratado como inexistente | RN03 |
| Empréstimo com objeto de uma conta e contato de outra | Recusado | RN73 |
| Tentar emprestar objeto já emprestado ou extraviado | Objeto não aparece na lista de seleção; se o pedido chegar mesmo assim, é recusado | RN05, RN14, RN41 |
| Tentar emprestar para contato com empréstimo atrasado | Recusado com mensagem; o contato volta a poder receber empréstimos quando os atrasos forem encerrados | RN20 |
| Contato com empréstimo em tolerância (não atrasado) | Pode receber novo empréstimo normalmente | RN20, RN26 |
| Nome do objeto só com espaços | Tratado como vazio: "Informe o nome do objeto" | RN06 |
| Excluir objeto ou contato com empréstimo em aberto | Exclusão bloqueada com mensagem explicativa | RN09, RN11 |
| Contato ligado a conta sem nome completo | O dono continua vendo o nome que digitou | RN142 |
| Conta muda o apelido com empréstimos em aberto | Todas as telas do dono passam a mostrar o novo apelido na próxima leitura | RN142 |
| CPF com todos os dígitos iguais ou dígito verificador errado | "CPF inválido" | RN143 |
| Trocar a própria senha com a senha atual errada | "Senha atual incorreta", junto com os outros erros; nada muda e a sessão continua | RN140 |
| Trocar a própria senha com outras sessões abertas | As outras sessões acabam; a de quem trocou continua | RN140 |
| Prazo com decimais, negativo ou zero | "O prazo deve ser de pelo menos 1 dia" | RN17 |
| Prazo muito longo (ex.: 400 dias) | Aceito | RN17 |
| Data do empréstimo futura | "A data do empréstimo não pode ser futura" | RN15 |
| Empréstimo retroativo com vencimento efetivo já passado | Salvo e já exibido como "Atrasado" | RN15, RN27 |
| Empréstimo retroativo com data anterior à devolução do empréstimo anterior do mesmo objeto | Recusado: "Este objeto só voltou em DD/MM/AAAA. A data do empréstimo não pode ser anterior" | RN16 |
| Empréstimo com data igual à da última devolução do objeto | Permitido | RN16 |
| Computador do dono em outro fuso horário | Vencimento, atraso e "hoje" das validações calculados no horário de Brasília | RN22, RN24 |
| Entre 21:00 e 23:59 em Brasília com computador em fuso à frente (ex.: Lisboa já no dia seguinte) | A data de hoje continua sendo a de Brasília; o dia seguinte é recusado como futuro | RN22 |
| Vencimento às 23:59 | Às 23:59:30 ainda não é atraso; às 00:00 do dia seguinte já é | RN24 |
| Data limite na sexta | Sem atraso até segunda 23:59 | RN26 |
| Data limite na sexta e segunda é feriado | Sem atraso até terça 23:59 | RN26 |
| Data limite no sábado ou no domingo | Sem atraso até segunda 23:59 (ou o próximo dia útil) | RN26 |
| Data limite em dia útil seguido de dia útil | Atrasado a partir de 00:00 do dia seguinte | RN26, RN27 |
| Data limite véspera de feriado móvel (ex.: quinta 02/04/2026, antes da Sexta-feira Santa) | Sem atraso até segunda 06/04/2026 23:59 | RN25, RN26 |
| Data limite antes do Carnaval (ex.: sexta 13/02/2026), com a sugestão inicial | Sem atraso até quarta-feira de Cinzas 18/02/2026 23:59 | RN25, RN26, RN58 |
| Data limite na véspera de Corpus Christi (ex.: quarta 03/06/2026), com a sugestão inicial | Sem atraso até sexta 05/06/2026 23:59 | RN25, RN26, RN58 |
| Dono exclui da lista (ou edita a data de) um ponto facultativo com empréstimo em tolerância por causa dele | O vencimento efetivo é recalculado na hora; o empréstimo pode passar a atrasado imediatamente | RN59 |
| Data limite na véspera de uma data não útil cadastrada pelo dono (ex.: terça 10/11/2026, com 11/11/2026 cadastrada) | Sem atraso até quinta 12/11/2026 23:59 | RN26, RN78 |
| Cadastrar a mesma data duas vezes na conta | "Essa data já está cadastrada" | RN78 |
| Cadastrar período que inclui uma data ou parte de outro período da conta | "O período inclui uma data já cadastrada" | RN78 |
| Cadastrar data de um dia que cai dentro de um período da conta | "Essa data já está cadastrada" | RN78 |
| Período com data final igual à inicial | Salvo como data de um dia só | RN78 |
| Período de exatamente 60 dias, contando o primeiro e o último | Aceito; com 61 dias, "O período deve ter no máximo 60 dias" | RN78 |
| Data limite na véspera de um período cadastrado | Sem atraso até o primeiro dia útil depois do fim do período | RN26, RN78 |
| Dono altera a configuração depois de devoluções já registradas | Os dias de atraso dessas devoluções não mudam | RN36, RN59 |
| Renovar durante a tolerância | Permitido; a nova data limite parte da data limite atual | RN29, RN30 |
| Renovar empréstimo atrasado | Recusado: "Empréstimos atrasados não podem ser renovados" | RN29 |
| Renovar empréstimo ativo de contato que tem outro empréstimo atrasado | Permitido; só o empréstimo atrasado fica sem renovação | RN29 |
| Renovar, devolver ou registrar perda de empréstimo encerrado | Opção indisponível | RN29, RN32, RN38 |
| Editar objeto emprestado | Permitido; o estado de saída gravado no empréstimo não muda | RN19 |
| Devolução no mesmo dia do empréstimo | Permitida; tempo emprestado = 0 dias | RN34, RN52 |
| Devolução exatamente no dia do vencimento efetivo | Não é atraso | RN36 |
| Devolução com data futura | "A data de devolução não pode ser futura" | RN34 |
| Devolução antes da data limite sem marcar "Solicitada pelo dono" | Aceita sem justificativa | RN37 |
| Objeto volta em estado pior que o da saída | Devolução aceita; o histórico mostra os dois estados | RN35, RN51 |
| Perda registrada antes da data limite (ex.: amigo avisou que perdeu) | Permitida; o dono pode trocar a data sugerida | RN39, RN40 |
| Motivo da não devolução com menos de 5 caracteres | "Informe o motivo (mínimo de 5 caracteres)" | RN39 |
| Objeto extraviado que reaparece | No MVP continua "Extraviado". Se o registro de não devolução foi um engano, o dono cancela o empréstimo e o objeto volta a "Disponível"; se o objeto foi mesmo perdido e reapareceu, o tratamento fica para a v1.1 (seção 2.3) | RN41, RN60 |
| Empréstimo atrasado | Sai de "Vencem em breve", entra em "Atrasados" e aparece no filtro "Atrasado" | RN47, RN48 |
| Vários empréstimos atrasados | Um item por empréstimo em "Atrasados", do mais atrasado para o menos | RN48 |
| Vários empréstimos com prazo próximo | Um item por empréstimo em "Vencem em breve", ordenados pela data limite | RN46 |
| Tela inicial aberta durante a virada do dia | O painel muda quando o dono recarrega a página ou volta à tela inicial | RN44 |
| Empréstimo atrasado registrado como não devolvido | Encerrado; sai de "Atrasados" | RN49 |
| Contato excluído com empréstimos encerrados | Histórico mantido, exibindo "Contato removido" | RN54 |
| Contato excluído com observação, justificativa ou motivo nos empréstimos dele | Os textos são apagados e exibidos como "Texto removido junto com o contato" | RN55 |
| Texto livre de um empréstimo de outro contato cita o nome do contato excluído | Não é alterado: o sistema não procura nomes em textos de outros contatos | RN55 |
| Cancelar um empréstimo já cancelado | "Este empréstimo já foi cancelado"; nada muda | RN60 |
| Excluir empréstimo (ex.: pedido enviado direto ao servidor) | Recusado; a exclusão não existe | RN60 |
| Renovar, devolver, registrar perda ou editar a observação de empréstimo cancelado | Recusado: renovar, "Só um empréstimo ativo pode ser renovado"; os demais, com as mensagens de empréstimo encerrado | RN118 |
| Empréstimo cancelado e as outras telas | Não conta para status do objeto, bloqueio do contato, painel, "Peguei emprestado" nem para a RN16; só aparece no histórico do objeto e no filtro "Cancelado" | RN61, RN118 |
| Pedir objeto próprio, extraviado ou de outra comunidade | "Você não pode pedir o seu próprio objeto"; "Objeto extraviado não pode ser pedido"; "Objeto não encontrado" | RN114 |
| Pedir de novo com pedido pendente | "Você já tem um pedido em aberto para este objeto" | RN113 |
| Cancelar ou responder a pedido que não está pendente | "Só um pedido pendente pode ser cancelado"; "Este pedido já foi respondido" | RN115, RN116 |
| Id de pedido de outra conta ou de outra comunidade | Tratado como inexistente: "Pedido não encontrado" | RN99, RN115, RN116 |
| Vitrine e contato de quem pegou | A vitrine mostra só "Volta até"; nunca o nome nem os dados de quem está com o objeto | RN110 |
| Dono aprova pedido de objeto disponível | Aprova e registra o empréstimo hoje; os outros pedidos continuam Pendentes | RN117, RN144 |
| Dono tenta aprovar pedido de objeto emprestado ou extraviado | Sem "Aprovar" na tela; pelo endereço, "Este objeto não está disponível para empréstimo" e o pedido continua Pendente | RN117 |
| Quem pediu foi suspenso depois da aprovação | "Quem pediu não participa mais da comunidade" | RN144 |
| Empréstimo criado pelo pedido é cancelado | O pedido Aprovado volta a mostrar "Registrar empréstimo" | RN144, RN60 |
| Membro do pedido é suspenso | O pedido some da lista do dono; os objetos dele somem da vitrine | RN109, RN116 |
| Cancelar empréstimo com renovações | O empréstimo, as renovações, o aviso e as fotos ficam guardados | RN60 |
| Cancelar a devolução mais recente de um objeto | A RN16 passa a usar a devolução anterior a ela; o empréstimo pode ser registrado de novo com a data original | RN16, RN61 |
| Cancelar empréstimo atrasado | Sai de "Atrasados" e, se era o único atraso do contato, libera novos empréstimos para ele | RN20, RN61 |
| Objeto emprestado na lista de objetos | Mostra com quem está e a data limite; se atrasado, termina com "(atrasado)" | RN10 |
| Nenhum empréstimo para os filtros escolhidos | "Nenhum empréstimo encontrado para os filtros selecionados" | RN43 |
| Foto tirada com o celular em pé | Aparece em pé (o sistema aplica a orientação gravada pela câmera) | RN79 |
| Arquivo de outro tipo com nome de imagem (ex.: texto renomeado para "foto.jpg") | "A foto deve ser uma imagem JPEG, PNG ou WebP"; a foto anterior continua | RN79 |
| Foto com a localização (GPS) gravada | A localização é removida; nenhum dado do arquivo original é guardado | RN79 |
| PNG com fundo transparente | Aceito; a transparência é mantida | RN79 |
| Excluir objeto com foto | A foto é excluída junto | RN56, RN79 |
| Observação do objeto com 501 caracteres | "A observação deve ter até 500 caracteres"; nada é salvo | RN95 |
| Código de convite vencido (mais de 7 dias depois da geração) | "Código de convite inválido ou expirado" | RN81, RN84 |
| Código de convite já usado, inclusive por outra conta | "Código de convite inválido ou expirado" | RN82, RN84 |
| Código antigo depois de o dono gerar outro convite | "Código de convite inválido ou expirado"; só o novo vale | RN81, RN84 |
| Código de convite de contato cuja ligação foi desfeita | "Código de convite inválido ou expirado" (o convite foi apagado) | RN83, RN84 |
| Código digitado em minúsculas, com espaços ou sem o hífen | Aceito | RN84 |
| 11º código inválido na mesma hora | "Muitas tentativas. Tente novamente mais tarde" (429), mesmo que o código seja válido, até a primeira das 10 tentativas ter mais de 1 hora | RN85 |
| Dono gera convite para contato que já usa o sistema (ex.: pedido enviado direto ao servidor) | "Este contato já usa o sistema. Desfaça a ligação para gerar outro convite" | RN82 |
| Dono usa o convite de um contato dele mesmo | "Você não pode usar o convite de um contato seu" | RN84 |
| Conta já ligada a um contato do dono usa convite de outro contato do mesmo dono | "Sua conta já está ligada a um contato deste dono" | RN82, RN84 |
| Contato ligado é excluído pelo dono | A ligação é desfeita; os empréstimos dele somem da área "Peguei emprestado" e ficam no histórico do dono como "Contato removido" | RN54, RN83 |
| Ligação desfeita com a tela do empréstimo aberta na conta de quem pegou | O próximo pedido trata o empréstimo como inexistente | RN83, RN88 |
| Quem pegou emprestado abre (ou pede a foto de) um empréstimo de outra pessoa pelo endereço | Tratado como inexistente | RN88 |
| Quem pegou emprestado abre um objeto, contato ou empréstimo do dono pelo endereço | Tratado como inexistente: a conta só vê, na área "Peguei emprestado", os empréstimos dos contatos ligados a ela | RN88 |
| Conta do dono desativada | Os empréstimos dela continuam aparecendo, só para leitura, para quem pegou emprestado | RN66, RN88 |
| Informar devolução sem foto | "Anexe uma foto do objeto"; nada é salvo | RN89 |
| Informar devolução de novo com aviso pendente | "A devolução deste empréstimo já foi informada" | RN89 |
| Informar devolução de empréstimo encerrado | "Este empréstimo já foi encerrado" | RN89 |
| Devolução informada no prazo e confirmada pelo dono dias depois | Devolvido na data informada, sem atraso | RN36, RN91 |
| Devolução informada já com atraso | Na confirmação, os dias de atraso vão até a data informada, não até a confirmação | RN36, RN91 |
| Empréstimo passa a atrasado com o aviso pendente | Aparece em "Atrasados" como qualquer outro; o aviso não muda a situação | RN90 |
| Dono registra a não devolução ou cancela o empréstimo com o aviso pendente | O aviso é descartado | RN90 |
| Dono confirma a devolução informada anexando outra foto | Vale a foto anexada pelo dono | RN91 |
| Criar conta no modo uso pessoal | Conta e uso pessoal criados; a pessoa entra direto no Início | RN119, RN126 |
| Criar conta no modo código com código inválido, vencido ou já usado | "Código de convite inválido ou expirado", junto com os outros erros; nada é salvo; conta tentada em excesso: "Muitas tentativas. Tente novamente mais tarde" (429) | RN85, RN126 |
| Criar conta com modo desconhecido | "Dados inválidos"; campos de outro modo são ignorados | RN126 |
| Criar conta no modo comunidade com o identificador de um uso pessoal | "Escolha a comunidade" | RN103, RN121, RN126 |
| Pedir participação no uso pessoal de alguém | "Escolha a comunidade"; ele não aparece na busca | RN103, RN121 |
| Renomear o uso pessoal | "O uso pessoal não pode ser renomeado" | RN121 |
| Indicar administrador no uso pessoal | "O uso pessoal não aceita outros administradores" | RN121 |
| Plataforma tenta entrar no uso pessoal de outra conta | "Você não tem permissão para esta ação"; ele não está na lista de comunidades dela | RN122 |
| Criar o uso pessoal de novo | Devolve o mesmo, sem criar outro | RN120 |
| Convidado tenta qualquer coisa além de "Peguei emprestado", ou usa `?conta=` | "Você não tem permissão para esta ação" | RN124 |
| Ligação desfeita ou contato excluído com o convidado conectado | No pedido seguinte, 403 "Você não tem permissão para esta ação"; os dados continuam com o dono | RN83, RN125 |
| Conta com ligação e participação Pendente ou Suspensa na mesma comunidade | Entra como convidado, só em "Peguei emprestado"; a participação segue como está | RN123 |
| Conta com ligação e participação Aprovada na mesma comunidade | Continua com o acesso de membro; a ligação só mostra os empréstimos | RN123, RN127 |
| Conta só com acesso de convidado ou só com uso pessoal entra | Entra normalmente; "Seu cadastro ainda está aguardando aprovação" só sem nenhum outro acesso e com participação pendente | RN77, RN128 |
| Usar o código de convite sem estar em nenhuma comunidade | Aceito; a conta vira convidada na comunidade do contato | RN127 |
| Mensagem pelo WhatsApp que não é palavra-chave, ou de número não cadastrado | Ignorada: sem resposta e nada gravado | RN135 |
| " menu " ou "Menu" | Aceita como MENU | RN135 |
| Mensagem chega do número sem o 9º dígito (55 11 8765-4321) | Tratada como do número com o 9º dígito | RN131 |
| Contato sem conta manda MENU ou 1 a 4 | Com empréstimo em aberto, recebe a lista do que pegou, por comunidade, e o convite para criar a conta; sem nada em aberto, só o convite para criar a conta e informar o telefone em "Minha conta" | RN136, D79 |
| Número descadastrado manda MENU | Sem resposta; só SAIR e VOLTAR respondem | RN132, RN135 |
| Dono tenta religar o aviso de um contato que respondeu SAIR | A caixa fica desabilitada, com "Este contato pediu para não receber avisos"; nada é enviado ao número | RN132 |
| Registro de não devolução | Nenhum aviso | RN133 |
| WhatsApp (WAHA) fora do ar ao registrar um empréstimo (contêiner parado ou sem resposta) | O empréstimo é registrado normalmente; a mensagem fica "Aguardando", sem gastar tentativa, e sai quando o WAHA volta; "Minha conta" mostra que os avisos estão fora do ar | RN138, RN149 |
| WAHA no ar responde com erro (ex.: 500) | A mensagem é tentada até 3 vezes (esperando 30 segundos e 2 minutos) e fica "Falhou" com "WAHA respondeu 500" | RN138 |
| Sessão do WAHA caída (parada, com falha ou esperando o QR code) | Nada é enviado; as mensagens ficam "Aguardando", sem gastar tentativa, e saem quando a sessão volta; "Minha conta" mostra que os avisos estão fora do ar | RN149 |
| WhatsApp bloqueia o envio por um tempo (erro 463 ou 475, ou resposta 429) | Envios pausados por 30 minutos, sem gastar tentativa, com o erro "WhatsApp bloqueou o envio (463)" (ou 475, ou "WAHA respondeu 429"); "Minha conta" mostra a pausa; não se reinicia nem se pareia a sessão de novo | RN148, RN149 |
| Destino fora de `WHATSAPP_DESTINOS_PERMITIDOS` no modo waha (ou a lista vazia) | A mensagem fica "Falhou" na hora, com "destino fora da lista de permitidos"; no simulador nenhuma trava vale | RN148 |
| Mais de 10 mensagens para o mesmo número em uma hora | As seguintes esperam 10 minutos, sem gastar tentativa | RN148 |
| WAHA reenvia a mesma mensagem recebida (mesmo identificador) | Tratada uma vez só: o reenvio não gera outra resposta | RN153 |
| API desligada às 9h do dia de um lembrete | O lembrete sai na primeira passada depois que a API volta, se ainda for antes das 20h; senão, no dia seguinte, se ainda for devido (o prazo próximo dura até o vencimento efetivo) | RN147 |
| Rotina dos lembretes rodando duas vezes ao mesmo tempo, ou de novo no mesmo dia | Cada lembrete é gerado uma vez só | RN147 |
| Renovação depois do lembrete, para uma data ainda dentro dos 2 dias | Novo lembrete na próxima passada, com a nova data limite | RN145, RN147 |
| Empréstimo atrasado há 10 dias ou mais, mesmo com um aviso perdido (ex.: API desligada do 7º ao 9º dia) | Nenhum aviso de atraso; o empréstimo continua em "Atrasados" no painel | RN146, RN48 |
| Consentimento marcado (ou VOLTAR) depois do dia do lembrete | O lembrete daquele dia não é mandado depois; só os seguintes chegam | RN147, RN152 |
| Dono com o próprio número conectado ao WAHA | Os avisos e lembretes dele ficam "Não entregue" com "destino é o número conectado"; ele os vê no painel, no detalhe do empréstimo e em "Minha conta" | RN138, RN150, D75 |
| Contato novo cadastrado sem marcar "A pessoa concordou em receber avisos pelo WhatsApp" | Não recebe avisos nem lembretes | RN152 |
| Ação recusada (ex.: renovar empréstimo atrasado) | Nenhum aviso é enfileirado | RN138 |
| Aviso destinado ao próprio número ligado ao WAHA | Não é enviado: fica "Falhou" com "destino é o número conectado" | RN138, D75 |
| Link de mensagem com uma comunidade a que a conta não tem acesso | O parâmetro é ignorado; a tela abre na comunidade atual, com as regras de acesso de sempre | RN137 |
| Mensagem recebida do WAHA sem assinatura válida | Recusada com "Assinatura inválida"; nada é tratado | RN139 |
| Abrir `/simulador` fora do modo simulador | "Simulador desligado. Use WHATSAPP_MODO=simulador no backend." | RN139 |
| Em "Minha conta", telefone de outra conta, mesmo sem o 9º dígito | "Este telefone já está em uso por outra conta"; nada é salvo | RN130, RN131 |

## 10. Requisitos não funcionais

- **Desempenho:** a lista de objetos, a de empréstimos, a tela inicial e o histórico de um objeto abrem em até 2 segundos com até 1.000 objetos e 5.000 empréstimos cadastrados na conta.
- **Usabilidade:** a data limite e os dias faltantes aparecem juntos e na hora, enquanto o dono digita o prazo (RN23). Datas no formato DD/MM/AAAA. O painel fica no topo da tela inicial, sem precisar abrir outra tela.
- **Acessibilidade:** campos com rótulos legíveis por leitor de tela, contraste mínimo WCAG 2.1 AA, e situações (Vigente/Atrasado/Encerrado) e itens do painel indicados por texto, não só por cor ou ícone.
- **Privacidade (LGPD):** os contatos são dados pessoais de terceiros. O sistema guarda apenas o necessário (nome e, se o dono quiser, telefone e e-mail), não compartilha esses dados, exige login para qualquer acesso (RN01) e separa os dados por conta e por comunidade (RN03, RN99). Além do dono, só o administrador da comunidade, na dela, e a plataforma acessam esses dados, para dar suporte (RN72, RN105); o administrador de uma comunidade não vê de quais outras o membro participa (RN98). Quem pegou emprestado vê só os empréstimos do contato ligado à conta dele, com o nome de usuário e o e-mail do dono, e nunca o que o dono cadastrou sobre o contato (RN88); na vitrine da comunidade, os membros veem só a data de volta de um objeto emprestado, nunca o nome nem os dados de quem está com ele (RN110); a ligação só acontece por um código gerado pelo dono (RN81, D44), porque o sistema não confirma e-mails. Ao excluir um contato, saem do sistema o cadastro, o vínculo com os empréstimos (RN54) e os textos livres dos empréstimos dele (RN55), porque podem conter informação pessoal ("Bruno perdeu o jogo na mudança"). Antes da exclusão, o sistema informa ao dono o que será apagado. Pelo WhatsApp, o telefone só é usado com consentimento (RN129), quem responde SAIR não recebe mais nada (RN132), o nome que o dono deu ao contato só vai para o próprio dono (RN134) e o menu só mostra o que a conta veria nas telas (RN136). O contato só recebe se o dono marcou que a pessoa concordou (RN152), nenhuma linha de log tem telefone: um filtro troca telefones e códigos de chat por marcadores (RN148), as telas de avisos não mostram telefone (RN150) e os dados do canal têm finalidade e prazo de guarda definidos (RN151).
- **Segurança:** senhas guardadas de forma cifrada; acesso apenas por conexão segura (HTTPS). Isolamento entre comunidades em duas camadas, filtro no código e Row-Level Security no PostgreSQL com `FORCE ROW LEVEL SECURITY`, que vale para o usuário da API, sem superusuário nem BYPASSRLS (RN99). As mensagens recebidas do WhatsApp só são aceitas com a assinatura HMAC do WAHA (RN139). O WAHA roda na máquina do dono com a porta presa em 127.0.0.1, as chaves (API do WAHA e HMAC) ficam no `.env`, fora do Git, e só números da lista de destinos permitidos recebem mensagem (RN148).
- **Horário de referência:** todos os cálculos de vencimento, atraso e prazo próximo e o "hoje" das validações de data usam o horário de Brasília (America/Sao_Paulo), independentemente do fuso do computador (RN22, RN24).
- **Calendário de feriados:** os feriados nacionais e as datas dos pontos facultativos, fixos e móveis, são calculados pelo sistema para qualquer ano, sem tabela mantida à mão (RN25). Só a escolha e os ajustes do dono sobre os pontos facultativos (RN57) e as outras datas não úteis que ele cadastra (RN78) são gravados, separados por conta e por comunidade.
- **Testabilidade:** o cálculo de vencimento efetivo, situação, dias faltantes, dias de atraso e prazo próximo depende apenas das datas do empréstimo e de um momento atual recebido como entrada, nunca lido diretamente do relógio do servidor. Os exemplos de vencimento efetivo da seção 7, os casos de borda da seção 9 e os cenários datados das histórias de usuário são os casos de teste de aceite dessas regras e devem ser escritos antes da implementação. Os testes automáticos rodam com o WhatsApp desligado e nunca enviam mensagem de verdade; o envio ao WAHA é testado com um servidor simulado (RN139). A rotina dos lembretes também recebe o momento atual como entrada (RN147), e as pausas do envio (intervalo, "digitando...") são trocadas nos testes, que não esperam de verdade.
- **Plataforma:** sistema web, acessado pelo navegador e pensado para tela de computador (a partir de 1280 px de largura). Navegadores suportados: versões atuais de Chrome, Edge e Firefox. No navegador do celular as funções continuam acessíveis, mas sem layout dedicado. Os dados ficam em um servidor, para o dono acessar o mesmo acervo de qualquer computador.

## 11. Decisões e premissas

| ID | Decisão | Alternativas consideradas | Justificativa |
| --- | --- | --- | --- |
| D01 | Cada conta pertence a um único dono; contatos não acessam o sistema (revista pela D44: quem pegou emprestado pode ver, com uma conta própria, os empréstimos ligados a ela) | Contatos com login próprio; acervo compartilhado | Mantém o escopo de um app pessoal, como o Anota Aí |
| D02 | Categorias vêm de uma lista fixa | Categorias livres criadas pelo dono | Evita duplicidade ("Livro" x "Livros") e facilita o filtro |
| D03 | Estado de conservação em escala fixa de 5 níveis | Texto livre | Permite comparar o estado na saída e na volta |
| D04 | Prazo em dias corridos; a data limite é calculada e exibida junto com os dias faltantes | Mostrar só um dos dois; dono escolhe a data limite | Definição do dono: os dois formatos ao mesmo tempo |
| D05 | Status do objeto e situação do empréstimo são calculados; só o encerramento é gravado | Gravar status e atualizar por rotina | Evita inconsistência, por exemplo um "Atrasado" que não foi atualizado |
| D06 | Estado de conservação da saída fica gravado no empréstimo | Ler sempre o estado atual do objeto | Preserva o histórico mesmo que o objeto seja editado depois |
| D07 | Data do empréstimo pode ser retroativa, mas não futura | Só a data de hoje; permitir datas futuras | Retroativa permite registrar empréstimos já feitos |
| D08 | Empréstimo atrasado não pode ser renovado; os outros empréstimos ativos do mesmo contato continuam renováveis | Permitir renovar atrasados; bloquear todas as renovações do contato | Definição do dono: o bloqueio é do empréstimo atrasado, não da pessoa |
| D09 | Na devolução, o estado de conservação do objeto é atualizado para o estado no retorno | Manter o estado do cadastro e só registrar o de retorno | O próximo empréstimo já sai com o estado real do objeto |
| D10 | Perda e não devolução são um único tipo de encerramento ("Não devolvido"), com motivo em texto livre | Dois tipos separados (Perda / Não devolução) | O pedido trata os dois casos juntos; o motivo diferencia |
| D11 | A data em que o objeto deveria ter sido devolvido vem preenchida com a data limite atual, mas pode ser alterada | Campo vazio; usar sempre a data limite | Evita digitação no caso comum e permite registrar perda antecipada |
| D12 | A lista de empréstimos mostra todas as situações, mas abre filtrada em Vigente e Atrasado | Lista só de ativos; abrir com todos | Atende ao pedido de "empréstimos ativos" e ao filtro "encerrado" |
| D13 | O aviso de prazo próximo começa 2 dias antes da data limite e segue durante a tolerância | Encerrar o aviso na data limite | Definição do dono (2 dias); durante a tolerância o dono ainda precisa ser lembrado |
| D14 | No MVP, avisos e alertas ficam só no painel da tela inicial, calculados ao abrir a tela | Notificação do navegador às 20:00 | O painel atende à proposta de valor sem agendador nem infraestrutura de notificação; a notificação fica para a v1.1 |
| D15 | Excluir contato mantém os empréstimos encerrados no histórico, sem nenhum dado do contato, inclusive os textos livres | Bloquear exclusão de contato com histórico; apagar os empréstimos; só avisar que os textos ficam | Preserva o histórico do objeto e atende à LGPD a baixo custo |
| D16 | Sem limite máximo de prazo nem de quantidade de renovações | Limitar prazo (ex.: 365 dias) ou número de renovações | Definição do dono ("a princípio não existe limite de prazo") |
| D17 | Quando o dono precisa do objeto antes do prazo, ele anota na observação e registra a devolução marcando "Solicitada pelo dono", com justificativa | Criar um fluxo de "pedido de devolução" com novo prazo | Definição do dono; não exige regra nova de prazo |
| D18 | Vencimento às 23:59 do horário de Brasília, para qualquer computador; o atraso começa às 00:00 do dia seguinte | Usar o fuso do computador; escrever 23:59:59 | Definição do dono; o mesmo empréstimo não fica atrasado em um computador e em dia no outro |
| D19 | Tolerância: se a data limite ou o dia seguinte não forem úteis, o vencimento vai para as 23:59 do primeiro dia útil posterior à data limite | Só adiar quando a própria data limite não é útil | Generaliza os exemplos do dono (sexta → segunda; feriado → próximo dia útil) |
| D20 | Feriados nacionais sempre contam como dia não útil; os pontos facultativos (Carnaval, Cinzas e Corpus Christi) são sugestões do sistema que o dono marca ou desmarca. Todas as datas são calculadas automaticamente | Fixar os pontos facultativos para todos; só feriados nacionais; incluir feriados estaduais e municipais | Definição do dono: o sistema sugere, mas quem decide é o dono. A sugestão inicial marca Carnaval e Corpus Christi e deixa Cinzas como útil, porque o ponto facultativo de Cinzas vale só até as 14h |
| D21 | Dias de atraso contam a partir do vencimento efetivo, não da data limite | Contar a partir da data limite | Se os dias de tolerância não são atraso, não devem entrar na contagem |
| D22 | O alerta de atraso sai do painel na devolução e também no registro de não devolução | Tirar só na devolução | O registro de não devolução também encerra o empréstimo |
| D23 | O bloqueio de novos empréstimos vale para o contato com qualquer empréstimo atrasado e termina quando todos forem encerrados | Bloqueio por prazo fixo após a devolução | Definição do dono: o bloqueio dura enquanto houver atraso |
| D24 | A data do empréstimo não pode ser anterior à última devolução do mesmo objeto | Verificar só empréstimos em aberto (RN05) | Impede períodos sobrepostos no histórico do objeto |
| D25 | O "hoje" das validações também usa o horário de Brasília | Usar a data do computador | Mesma razão da D18: as regras dão o mesmo resultado em qualquer computador |
| D26 | Sistema web, pensado para o computador; no celular funciona pelo navegador, sem layout dedicado | App nativo para celular; web responsiva com o mesmo peso | Definição do dono: uso principal no PC |
| D27 | Login com e-mail e senha desde o MVP, com dados separados por conta | Sistema sem login | Um sistema web publicado exporia dados pessoais de terceiros (LGPD) |
| D28 | O MVP não tem imagem do objeto (revista pela D43) | Imagem opcional desde o início | Imagem exige armazenamento, validação e redimensionamento e não muda nenhuma decisão do dono; ficava para a v1.1 |
| D29 | O MVP não tem reserva; a renovação depende apenas de o empréstimo estar ativo | Especificar a reserva já no MVP | A reserva é a maior fonte de complexidade (conflitos de período, cancelamento, expiração); fica para a v2.0, quando a renovação passa a exigir período livre |
| D30 | No MVP, "Extraviado" é definitivo | Permitir que o objeto volte a "Disponível" | Evita regras de histórico para o reaparecimento; fica para a v1.1 |
| D31 | Mudar os pontos facultativos recalcula os empréstimos em aberto, mas não as devoluções já registradas, cujos dias de atraso ficam gravados | Recalcular também o histórico; aplicar a mudança só a empréstimos novos | O dono vê o efeito da escolha na hora nos empréstimos em andamento, e o histórico não muda depois de fechado. É a única exceção à D05 |
| D32 | *(Revista pela D62: era exclusão.)* O dono pode excluir qualquer empréstimo, em aberto ou encerrado, com confirmação; não há função de desfazer devolução | Excluir só empréstimos em aberto; função "desfazer devolução" que reabre o empréstimo | Definição do dono: ele tem controle total do acervo. Um único mecanismo corrige qualquer registro errado; uma devolução indevida é corrigida excluindo o empréstimo e registrando-o de novo com a data original |
| D33 | A lista de objetos mostra com quem está cada objeto emprestado e até quando | Mostrar só o status "Emprestado" | Atende diretamente à proposta de valor ("saber onde está cada objeto") sem abrir outra tela |
| D34 | Dois perfis, Administrador e Dono; o administrador cadastra contas e define o perfil de cada uma (o visitante cria só conta de Dono, D41). Revista pela D45, que acrescenta o perfil Contato, e pelas D53 e D54, que trocam os perfis por papéis de comunidade | Um perfil só; perfil escolhido por quem cria a conta | Definição do dono: o administrador controla quem tem acesso a tudo |
| D35 | O administrador vê e altera os dados de qualquer conta, escolhendo a conta em que vai trabalhar | Administrador só gerencia contas, sem ver os dados; administrador só consulta | Definição do dono: controle geral do sistema. O acesso a dados pessoais de contatos passa a incluir os administradores, e a seção 10 (LGPD) registra isso |
| D36 | (Revista pelas D49 e D54: por papel e por comunidade, RN68.) As permissões são por perfil, em uma lista fixa de ações; o perfil Administrador tem sempre todas, e a consulta é sempre liberada ao dono | Permissões por conta; permissões também para o administrador; consulta configurável | Definição do dono ("o administrador determina o que cada perfil pode fazer"). Fixar o administrador evita que o sistema fique sem ninguém capaz de gerenciá-lo; sem consulta, a conta de dono não teria uso |
| D37 | A primeira conta administradora é criada na instalação, pela configuração do servidor | Primeira conta criada vira administradora; tela de instalação | A conta criada pelo visitante nunca é Administrador (RN77), então o primeiro administrador precisa existir antes; a configuração do servidor não fica exposta na internet |
| D38 | Conta é desativada, não excluída; sempre há pelo menos um administrador ativo | Excluir a conta e os dados; permitir ficar sem administrador | Desativar é reversível e não apaga histórico; sem administrador ninguém cadastraria contas |
| D39 | A entrada aceita o e-mail ou o nome de usuário da conta | Só e-mail; só nome de usuário | Definição do dono: nome de usuário é mais curto de digitar, e o e-mail continua valendo |
| D40 | A sessão termina após 60 minutos sem uso; cada ação recomeça a contagem | Prazo fixo de 60 minutos a partir da entrada; sessão sem prazo | Definição do dono: quem está usando não é desconectado no meio do trabalho, e o computador esquecido aberto se desconecta sozinho |
| D41 | O visitante cria a própria conta (e-mail, nome de usuário, senha e confirmação), sempre com perfil Dono, e depois entra pela tela de entrar (revista pela D45: ele escolhe entre "Sou dono" e "Peguei emprestado"; revista de novo pelas D51 e D53: ele escolhe a comunidade e nasce Membro pendente) | Só o administrador cadastra contas; entrar automaticamente depois de criar; visitante escolhe o perfil | Definição do dono: qualquer pessoa começa a usar sem depender do administrador; o perfil fixo impede que um visitante vire administrador |
| D42 | Uma lista só de datas não úteis por conta: os pontos facultativos (calculados todo ano, que o dono exclui, inclui e edita — datas editadas valem só no ano) e as outras datas que o dono cadastra (data, nome e justificativa opcional, válidas só no dia informado). A configuração de uma conta não interfere em outra | Manter as 3 marcas separadas da lista; transformar os pontos em datas comuns, recadastradas todo ano; incluir feriados estaduais e municipais calculados pelo sistema | Definição do dono: tudo num lugar só, ajustável à realidade de cada dono, sem precisar recadastrar os pontos todo ano |
| D43 | A foto do objeto entra no MVP: uma foto opcional por objeto, cadastrada pelo dono para mostrar o estado dele, guardada pelo próprio sistema (reduzida, em WebP e sem metadados) e vista só com login; a tela inicial ganha cartões dos empréstimos em aberto com a foto (RN79, RN80) | Manter a imagem na v1.1 (D28); guardar as fotos num serviço externo de imagens; várias fotos por objeto | Pedido do dono: a foto mostra o estado do objeto ao emprestar. Guardar no próprio sistema mantém a separação por conta (RN03) sem serviço novo; outras fotos (ex.: na devolução) podem vir depois |
| D44 | Quem pegou emprestado liga a conta dele ao contato do dono por um código de convite, gerado pelo dono no contato, de uso único e válido por 7 dias. A ligação vale para todo o histórico do contato, e o dono pode desfazê-la (RN81–RN85) | Ligar pelo e-mail do contato igual ao da conta; o dono informar o nome de usuário do amigo | O sistema não confirma e-mails: ligar pelo e-mail deixaria qualquer um ver os empréstimos de outra pessoa, e um erro de digitação no nome de usuário mostraria o empréstimo a um estranho. Com o código, só vê quem o recebeu do dono, e o mesmo mecanismo serve para vários donos. A mesma mensagem para todo código recusado e o limite de tentativas impedem descobrir códigos por tentativa e erro |
| D45 | (Revista pela D53: não há mais perfis Dono e Contato nem "Quero emprestar meus objetos"; a ideia de uma conta por pessoa continua, D50.) Uma conta por pessoa: o perfil Contato é escolhido na criação de conta ("Peguei emprestado") e pode passar a Dono ("Quero emprestar meus objetos"); contas de perfil Dono e Administrador também têm a área "Peguei emprestado" (RN63, RN77, RN94) | Perfis separados, com duas contas para quem empresta e também pega emprestado | Um login só para cada pessoa, com os mesmos dados; quem começou só pegando emprestado passa a emprestar sem perder as ligações |
| D46 | Quem pegou emprestado vê os empréstimos em aberto e o histórico dos contatos ligados a ele, com o dono de cada um e os prazos do calendário do dono, mas nada mais do dono nem o que o dono cadastrou sobre o contato. A única ação é informar a devolução, com foto obrigatória; a devolução só é registrada quando o dono confirma, com a data informada, e o dono também pode recusar (RN86–RN93) | Só os empréstimos em aberto; quem pegou emprestado registrar a devolução sozinho; devolução informada sem foto | Pedido do dono: todos os envolvidos usam o sistema, sem acesso ao resto dos dados do dono. A foto garante o estado do objeto na devolução, e a confirmação mantém o dono no controle do acervo. Contar o atraso até a data informada evita que a demora do dono em confirmar prejudique quem devolveu |
| D47 | Uma data não útil pode ser um período (data inicial e data final opcional, de até 60 dias), exibido em uma linha; nenhum dia pode estar em duas datas ou períodos da conta (RN78) | Cadastrar os dias um a um; período sem limite de tamanho | Feriados e recessos de vários dias seguidos são cadastrados de uma vez. O limite evita que um engano na data final (por exemplo, no ano) torne meses inteiros não úteis, e a regra sem sobreposição mantém a lista sem repetições |
| D48 | Um banco de dados só, com a comunidade gravada em cada registro (`comunidade_id` em todas as tabelas de dados) | Um banco por comunidade (cliente) | Definição do dono: etapas seguintes (vitrine entre comunidades, aluguel pago) viram acréscimos e não reescrita; um banco por cliente daria isolamento físico, mas operação N vezes maior |
| D49 | Isolamento em duas camadas (abordagem B): filtro por comunidade no código **e** Row-Level Security no PostgreSQL, com `ENABLE` e `FORCE ROW LEVEL SECURITY`, porque a API conecta como dona das tabelas (RN99) | A: só filtro no código; C: um schema por comunidade | Definição do dono: "nenhuma comunidade interfere na outra" vira garantia do banco, não só do cuidado de quem escreve cada consulta; com o filtro sozinho, um filtro esquecido vira vazamento entre clientes. C atrapalharia a conta com várias comunidades e repetiria cada mudança do esquema N vezes |
| D50 | Uma conta por pessoa, que pode participar de várias comunidades, por uma tabela de participação com papel e situação (RN97) | Uma conta por comunidade | Definição do dono: um login só, e a etapa 2 (entre comunidades) fica preparada; uma conta por comunidade duplicaria a pessoa |
| D51 | Na criação da conta, a pessoa escolhe a comunidade (busca a partir de 3 letras) e o cadastro fica pendente até o administrador da comunidade aprovar (RN77, RN100) | Entrada livre; código de convite da comunidade; só a plataforma cadastra | Definição do dono: comunidades fechadas, em que o administrador decide quem entra |
| D52 | O calendário (pontos facultativos e datas não úteis) é por comunidade, e as regras de devolução seguem o calendário do dono, sem regras por objeto (RN97). O dono pode pedir o objeto de volta ou deixar de emprestar a qualquer momento | Calendário único da conta; regras de devolução por objeto | Definição do dono: o mesmo dono pode ter calendários diferentes em comunidades diferentes, sem uma configuração interferir na outra |
| D53 | Os perfis Dono e Contato deixam de existir: todo membro empresta e pega emprestado; "Quero emprestar meus objetos" (RN94) e a HU26 saem (RN63) | Manter os perfis dentro de cada comunidade | Definição do dono: com comunidades, a divisão entre quem empresta e quem pega perde o sentido |
| D54 | Três papéis: administrador da plataforma (equipe de TI, acesso a tudo e a todos), administrador da comunidade (só a própria) e membro. O administrador da comunidade nunca mexe na conta (desativar, senha) nem vê de quais outras comunidades o membro participa (RN98) | Administrador da comunidade também gerencia contas | Definição do dono: desativar a conta ou trocar a senha derrubaria a pessoa em comunidades que não são dele |
| D55 | Decisão do Claude, para o dono conferir: as políticas de RLS aceitam **apenas** a comunidade do pedido, sem exceção para o administrador da plataforma (RN99) | Política com exceção "plataforma vê tudo" | Uma exceção no RLS seria o caminho de vazamento que a abordagem B quer fechar; nesta parte nenhuma tela lê dados de várias comunidades de uma vez. Relatórios entre comunidades, se vierem, terão desenho próprio |
| D56 | Decisão do Claude, para o dono conferir: o primeiro administrador de uma comunidade nova é indicado pela plataforma, na tela Comunidades, por e-mail ou nome de usuário (conta existente ou nova); a tela Contas continua da plataforma e cria contas sempre com comunidade e papel iniciais (RN64, RN104) | Ficar com a comunidade sem administrador; o próprio criador da conta virar administrador | Toda comunidade precisa de alguém que aprove os cadastros desde o início, e o papel inicial substitui o antigo perfil |
| D57 | Decisão do Claude, para o dono conferir: o administrador da comunidade (ou a plataforma) promove e rebaixa só membros já aprovados (RN104) | Promover também quem está pendente | Evita dar poder de administrador a quem ainda não foi aceito |
| D58 | Decisão do Claude, para o dono conferir: o administrador da plataforma, numa comunidade em que não participa, usa as permissões do papel Administrador dela, não tem dados próprios ali e só trabalha nos dados de um membro escolhido; não aparece na lista de Membros (RN105) | Criar um participante fantasma; dar acesso sem escolher a conta | Dá suporte sem entrar para a comunidade e sem misturar dados de contas |
| D59 | Decisão do Claude, para o dono conferir: só outro administrador da plataforma dá ou tira essa condição, e não se desativa nem se rebaixa o último ativo (RN106, RN67) | Qualquer um promover; permitir ficar sem administrador da plataforma | Mesma lógica da D38, agora no nível da plataforma |
| D60 | (Revista pela D68: o código passou a valer em qualquer comunidade, RN127.) Decisão do Claude, para o dono conferir: o código de convite só vale dentro da comunidade em que a pessoa trabalha; o de outra comunidade dá "Código de convite inválido ou expirado" (RN107) | Procurar o código em todas as comunidades | Procurar em todas exigiria uma consulta fora do RLS, uma exceção ao isolamento. Com o pedido de empréstimo (parte 3), o contato passará a nascer já ligado, e o convite perde importância |
| D61 | Decisão do Claude, para o dono conferir: indicar como administrador, na tela Comunidades, uma conta cuja participação está Suspensa levanta a suspensão (a participação passa a Aprovada com papel Administrador) | Recusar a indicação enquanto a suspensão durar | A plataforma decidiu dar o cargo; manter a suspensão o tornaria inútil |
| D62 | O dono cancela o empréstimo registrado por engano em vez de excluí-lo: o registro fica guardado, aparece no histórico do objeto como cancelado e deixa de contar para tudo (RN60, RN61, RN118). Revisa a D32 | Manter a exclusão (D32); cancelar só empréstimos em aberto | Pedido do dono (02/12/2026): ele quer o rastro do que foi registrado, sem perder o histórico. Os empréstimos continuam corrigíveis (registra-se de novo), e o cancelado não distorce status, bloqueios nem painel |
| D63 | Aprovar um pedido "Quero pegar" só registra a aprovação: não cria empréstimo, não reserva o objeto e não recusa os outros pedidos; o dono registra o empréstimo ao entregar (RN117) *(Substituída pela D84 em 22/12/2026: aprovar passou a registrar o empréstimo.)* | Aprovar já criar o empréstimo; aprovar recusar os outros pedidos do objeto; fila de reserva com bloqueio da renovação (RN19 antiga, D29) | Decisão do dono: o pedido só registra o interesse, e tudo depende da aprovação dele. Evita empréstimo sem entrega combinada e deixa a fila de reserva para uma versão futura |
| D64 | A vitrine mostra a data de volta dos objetos emprestados ("Volta até"), mas nunca o nome de quem pegou nem dados do contato (RN110) | Mostrar com quem está o objeto; não mostrar a data | Decisão do dono: os membros precisam saber quando o objeto volta para pedir, e os dados do contato continuam privados (LGPD, RN88) |
| D65 | Decisão do Claude, para o dono conferir: a vitrine não depende das permissões de módulo do papel Membro e só mostra objetos de membros com participação Aprovada (RN109) | Exigir a permissão de consultar objetos; mostrar também objetos de suspensos | Ver o acervo da comunidade é parte de participar dela; membro suspenso ou pendente não deve ter objeto exposto nem pedidos recebidos |
| D66 | Uso pessoal: o dono pode usar o sistema só para os empréstimos que faz, sem entrar em nenhuma comunidade. Por baixo continua sendo uma comunidade (marcada como pessoal, de uma conta só, em que a conta é a administradora), para manter o isolamento (RN99), o Row-Level Security e o `X-Comunidade` como são (RN119–RN121) | Um modo "sem comunidade" com dados fora das comunidades; uma comunidade comum que o dono cria e administra sozinho | Pedido do dono (02/12/2026): "o foco principal é o dono gerenciar os empréstimos que ele fez. Ele também pode optar por não entrar em nenhuma comunidade para fazer um empréstimo avulso". Reaproveitar a comunidade evita duplicar as regras e o RLS; na tela ela se chama "Uso pessoal" |
| D67 | Convidado: quem pegou emprestado acessa o sistema sem estar em nenhuma comunidade, só para a área "Peguei emprestado" da comunidade do dono, sem participação nem aprovação; o acesso nasce da ligação do contato e some quando a ligação acaba (RN123–RN125) | Exigir que a pessoa peça participação e seja aprovada; criar uma comunidade para cada ligação | Pedido do dono (02/12/2026): a pessoa que pegou emprestado deve conseguir acessar o sistema, sem estar em nenhuma comunidade, para registrar a devolução. Aprovação do administrador seria um obstáculo para quem só vai informar uma devolução; o isolamento fica garantido porque o convidado só vê os empréstimos dos contatos ligados a ele (RN88) |
| D68 | Decisão do Claude, para o dono conferir: três tabelas ficam fora do RLS, com só identificadores e o código, mantidas por gatilhos nas tabelas de origem: a ligação do convidado, o índice de convites e as tentativas de código sem comunidade. O código passa a ser procurado em todas as comunidades por esse índice, e todo dado continua sendo lido com a comunidade definida. Revisa a D60 | Consultar `contato` e `convite_contato` fora do RLS; uma função com permissões especiais; gravar na aplicação em vez de gatilhos | Sem a comunidade conhecida o RLS esconderia a ligação e o convite. Espelhos mínimos (sem nome, contato nem empréstimo) abrem a exceção só para achar a comunidade e não deixam a aplicação esquecer de atualizá-los, nem nas exclusões em cascata (RN99, RN107, RN127) |
| D69 | Decisão do Claude, para o dono conferir: a plataforma não acessa o uso pessoal de outra conta; só a lista na tela Comunidades, com a marca "Pessoal", e pode ativá-lo e desativá-lo (RN122) | A plataforma trabalhar no uso pessoal como nas outras comunidades (RN105) | O uso pessoal é privado por natureza (a pessoa não escolheu um grupo), e o suporte da plataforma não deve olhar os empréstimos avulsos de ninguém |
| D70 | Decisão do Claude, para o dono conferir: quem tem a ligação e a participação Pendente ou Suspensa na mesma comunidade entra como convidado, só em "Peguei emprestado" (RN123); e a criação de conta, no modo da comunidade, recusa o uso pessoal com "Escolha a comunidade" (RN121, RN126) | Recusar a ligação enquanto a participação não for aprovada; aceitar o uso pessoal como escolha | A ligação é um acesso concedido pelo dono do contato e não depende da participação, mas a participação pendente ou suspensa continua sem dar acesso de membro. O uso pessoal nunca é uma comunidade que se escolhe |
| D71 | Ajustes de interface para deixar o sistema mais intuitivo, sem mudar nenhuma regra: (1) os itens do menu e os títulos das telas passam a ser "Meus objetos" (era "Objetos"), "Explorar comunidade" (era "Objetos da comunidade") e "Emprestei" (era "Empréstimos"), com os endereços inalterados (`/objetos`, `/comunidade`, `/emprestimos`); (2) o Início mostra o cartão "Primeiros passos" (cadastre um objeto, registre um empréstimo, convide quem pegou emprestado), com cada etapa marcada quando cumprida, que some quando as três estão feitas ou com "Ocultar", e não aparece para o convidado; (3) no detalhe do empréstimo, se o contato não tem conta ligada e quem vê pode gerar convite, um aviso oferece "Gerar código de convite" (o mesmo convite de Contatos, RN81); se já tem, informa que o contato acompanha o empréstimo pelo sistema; (4) na tela de criar conta, o modo "Quero controlar meus empréstimos" (uso pessoal) vem marcado por padrão e em primeiro lugar, e os outros dois ficam como opções secundárias (RN126 inalterada); (5) as janelas de registrar devolução, registrar não devolução, cancelar e renovar empréstimo têm uma frase curta dizendo quando usar cada uma; (6) no empréstimo Devolvido, "Cancelar empréstimo" sai das ações principais e vira um link discreto no fim do detalhe, "Registrou por engano? Cancelar empréstimo", com a mesma confirmação (RN60 inalterada: o cancelamento continua valendo para encerrados); no Não devolvido o botão continua nas ações (pedido do dono, 21/12/2026) | Manter os nomes antigos; um tutorial separado; mudar também os endereços | Pedido do dono (02/12/2026), na revisão de usabilidade: "Objetos" e "Empréstimos" não deixavam claro de quem são os objetos nem o lado do empréstimo (o par "Emprestei"/"Peguei emprestado" fica simétrico), e quem chega não sabia por onde começar. Manter os endereços evita quebrar links e a API |
| D72 | Os avisos e o menu usam o WAHA (WhatsApp HTTP API, não oficial), rodando na máquina do dono num contêiner Docker e ligado a um número por QR code; o backend envia por HTTP e recebe as mensagens por webhook assinado com HMAC | API oficial da Meta (WhatsApp Cloud API); serviços pagos de mensagens | Pedido do dono (18/12/2026): API não oficial, simples, rodando na própria máquina para demonstração. A API oficial exige conta de desenvolvedor, modelos de mensagem aprovados e endereço público. Risco aceito: o WhatsApp pode bloquear números que usam automação não oficial; com pouco volume e só para números cadastrados o risco é baixo, mas não zero, por isso o modo real é opcional (D73) |
| D73 | O simulador é o padrão para os testes manuais e a demonstração sem número: a tela local `/simulador` (sem login, só no modo simulador) mostra as conversas dos telefones cadastrados e nada sai da máquina; os testes automáticos rodam com o WhatsApp desligado e com um WAHA simulado (RN139). **Revista em 22/12/2026:** não haverá chip de testes; o modo waha continua no número pessoal do dono, com as travas da RN148 | Chip de testes (pedido pelo desafio); demonstrar só com o número pessoal, sem simulador | Pergunta do dono (18/12/2026): testar e demonstrar sem chip de testes. O WAHA sempre precisa de uma conta real, e testar o menu de verdade exige outra pessoa mandando mensagem; o simulador mostra os dois lados (dono e quem pegou) lado a lado. Sem login porque é ferramenta local (decisão do construtor); nos outros modos as rotas não existem. Decisão do dono (22/12/2026): "O chip de teste não vai existir, vai continuar sendo meu pessoal por enquanto." Risco aceito: o WhatsApp pode bloquear o número pessoal, e o WAHA enxerga todas as conversas e grupos dele. Mitigações: só números da lista de destinos permitidos recebem (RN148), o ritmo de envio imita uma pessoa (uma por vez, intervalo, "digitando...", limite por número, pausa no bloqueio, RN148), só números cadastrados e com consentimento recebem (RN129, RN152), as conversas comuns do dono são ignoradas (RN135), o WAHA fica preso em 127.0.0.1 e a demonstração pode seguir no simulador se o WhatsApp falhar |
| D74 | Sem IA nem MCP: os avisos são textos fixos e o menu responde só às palavras-chave MENU, 1 a 4, SAIR e VOLTAR, e só a números cadastrados; o resto é ignorado (RN135). **Reforçada em 22/12/2026:** "o que avisar" (avisos e lembretes) fica separado de "como enviar" (fila e transporte), e as travas do envio ficam no nosso transporte e na fila (RN138, RN148) | Atendente com IA; servidor MCP entre o backend e o WAHA (o do laboratório, sugerido pelo desafio); responder a qualquer número | Decisão do dono: "não gostaria de uma IA integrada no início"; "só números cadastrados e só palavras-chave". Ignorar o resto deixa o número pessoal do dono funcionando para as conversas dele e não expõe o sistema a desconhecidos. O backend chama o WAHA por HTTP direto, sem camada a mais. Recomendação do Claude, aceita pelo dono (22/12/2026): com as travas (lista de permitidos, intervalo, "digitando...", limite e pausa) no nosso transporte, elas são testadas sem rede, com um WAHA simulado; um servidor MCP seria mais um processo para subir e só repetiria essas travas, e um agente com MCP não acrescentaria nada a avisos que são regras fixas e a um menu de palavras-chave. O Claude Code foi usado no desenvolvimento (prompts em prompts-whatsapp.md) |
| D75 | Decisão do Claude, para o dono conferir: quando o WAHA usa o número pessoal do dono, as mensagens destinadas a esse mesmo número não são enviadas (ficam "Falhou" com "destino é o número conectado") e as mensagens enviadas pelo próprio número são ignoradas (RN135, RN138). **Revista em 22/12/2026:** como não haverá chip de testes (D73), isso vale também para os lembretes; o dono vê os próprios avisos e lembretes no painel, no detalhe do empréstimo e em "Minha conta" (RN150), não no WhatsApp | Mandar a mensagem para si mesmo; tratar as mensagens próprias como palavras-chave | Mandar para o próprio número não chega como conversa comum, e tratar as próprias mensagens faria o menu responder às conversas do dono. Na demonstração, o lado do dono aparece no simulador ou nas telas, e o celular real mostra o lado de quem pegou emprestado |
| D76 | Decisão do Claude, para o dono conferir: três tabelas do WhatsApp ficam fora do RLS, como as da D68: a fila de mensagens, o descadastro por telefone e um espelho dos telefones dos contatos (só identificadores e o número normalizado, mantido por gatilho no contato). O resto do contato continua sendo lido com a comunidade definida | Ler `contato` fora do RLS; uma fila por comunidade | O webhook e o simulador recebem só um telefone, sem saber a comunidade: sem o espelho, o RLS esconderia o contato. A fila e o descadastro são do número, não de uma comunidade. Só o backend lê essas tabelas, e nenhuma resposta mostra dado de uma comunidade a quem não o veria nas telas (RN136) |
| D77 | O menu orienta, com informação e links para as telas, em vez de executar ações pela conversa; cada link leva `?comunidade=` e, sem sessão, volta ao caminho depois de entrar (RN136, RN137) | Menu que registra, reserva ou devolve pela conversa (passo a passo); só avisos, sem menu | Escolha do dono (opção B): dá a experiência das opções pedidas ("Quero emprestar", "Quero pegar emprestado", "Quero reservar", "Quero devolver") sem duplicar as regras, confirmações e fotos que já estão nas telas e sem guardar o estado da conversa |
| D78 | Decisão do Claude, para o dono conferir: SAIR vale para o telefone, não para um contato: enquanto o descadastro existir, nada é enviado ao número, o dono não religa o aviso no contato e só VOLTAR, enviado pelo próprio número, desfaz (RN132). Na conta, a escolha dos avisos começa desligada. **Revista em 22/12/2026:** no contato, a escolha também começa desligada e passa a se chamar "A pessoa concordou em receber avisos pelo WhatsApp"; os contatos antigos mantêm a marcação (RN129, RN152) | Desligar só a escolha do contato ou da conta; deixar o dono religar; contato ligado por padrão (versão anterior); pedir o consentimento pelo próprio WhatsApp, com uma primeira mensagem | O pedido para não receber é da pessoa dona do número, que pode estar cadastrada por vários donos. A conta liga por vontade própria; o contato sem conta não tem onde escolher, então o dono registra que perguntou, e a pessoa pode sair a qualquer momento. O desafio exige o consentimento de quem pegou emprestado antes do primeiro aviso; perguntar pelo WhatsApp seria justamente a mensagem não pedida que mais leva a bloqueio. Manter os contatos antigos foi escolha do dono, para não cortar avisos que já chegavam |
| D79 | Quem é só contato (sem conta) e manda MENU ou 1 a 4 recebe a lista do que pegou emprestado e está em aberto, agrupada por comunidade, com o convite para criar a conta; sem nada em aberto, só o convite (RN136) | Responder só o convite para criar a conta; não responder | Pergunta do dono (21/12/2026): o sistema aceita empréstimos para quem não tem conta, e essa pessoa pode querer só acompanhar. O número que escreve é confirmado pelo próprio WhatsApp e a lista mostra só os empréstimos ligados a esse telefone, os mesmos que ele já recebe nos avisos; sem links, porque sem conta não há login. Juntar todas as comunidades numa resposta foi escolha do dono |
| D80 | A própria conta troca a senha em "Minha conta", confirmando a senha atual; as outras sessões acabam e a de quem trocou continua (RN140) | Só a plataforma redefinir a senha; encerrar também a sessão de quem trocou; trocar sem pedir a senha atual | Pedido do dono (21/12/2026): não havia como trocar a própria senha. Pedir a senha atual impede a troca por quem encontra um computador conectado; encerrar as outras sessões derruba quem tenha a senha antiga, e manter a atual foi escolha do dono. A recuperação por e-mail ("esqueci minha senha") continua na v1.1 |
| D81 | A conta tem nome completo (obrigatório ao criar) e apelido (opcional); o contato ligado mostra ao dono o apelido efetivo e o nome completo da conta, calculados na leitura, e o nome digitado pelo dono fica guardado ("cadastrado como …"), voltando se a ligação for desfeita. E-mail e telefone da conta nunca aparecem ao dono (RN141, RN142) | Sobrescrever o nome do contato; só nome completo, sem apelido; mostrar também e-mail e telefone da conta, ou deixar a pessoa escolher mostrá-los | Pedido do dono (21/12/2026): a pessoa mantém os próprios dados e o dono vê o nome que ela escolheu. Sobrescrever apagaria o que o dono escreveu; o nome completo é longo para listas e mensagens, por isso o apelido. O e-mail é o login da conta e mostrá-lo sem escolha da pessoa o exporia a todos os donos ligados a ela; a escolha de mostrar ficou para quando for necessária (recomendação do Claude, aceita pelo dono) |
| D82 | O CPF entra na conta como campo opcional, validado e único, visível só para a própria conta e ainda sem uso na ligação (RN143) | Obrigatório já; ligar o contato pelo CPF agora; não guardar | Pedido do dono (21/12/2026): preparar a ligação por CPF, planejada para depois, sem exigi-lo agora. Único e validado desde já para a ligação futura não herdar dados ruins; mascarado e restrito à própria conta pela LGPD |
| D83 | O pedido "Quero pegar" leva por quantos dias quem pede quer usar (obrigatório, 1 a 365) e um recado opcional (até 200); continua sem reservar nem criar empréstimo (RN112, RN117) | Período com datas (de/até); dias opcionais; sem recado | Pedido do dono (22/12/2026): o dono precisava perguntar por fora o tempo de uso. Datas dariam a impressão de reserva, que é da v2.0 (D29) e o sistema não garante; dias seguem o formato do empréstimo. O recado resolve o "quando posso buscar" sem datas |
| D84 | Aprovar o pedido "Quero pegar" registra o empréstimo na hora, com o prazo do pedido confirmado numa janela, e o contato criado já ligado à conta de quem pediu, sem código de convite; com o objeto indisponível não se aprova. Um pedido Aprovado sem empréstimo (antigo ou com o empréstimo cancelado) mostra "Registrar empréstimo" (RN117, RN144). Substitui a D63 | Aprovar só registrar a aprovação, com um botão "Registrar empréstimo" depois (primeira versão desta revisão); aprovar com o objeto emprestado, deixando o empréstimo para quando voltar (seria a fila de reserva, D29) | Avaliação de usabilidade e pedido do dono (22/12/2026): depois de aprovar, o dono ainda precisava cadastrar o contato, gerar e mandar o código e registrar à mão; o dono preferiu que aprovar já empreste. Quem pede já tem conta e é membro aprovado, então o código não protege nada. A janela de confirmação permite ajustar o prazo e resolve os pedidos antigos sem dias |
| D85 | Ajuda por perfil e legenda das situações, sem regra nova: legenda "Em aberto = Vigente ou Atrasado; Encerrado = Devolvido ou Não devolvido; Cancelado = registrado por engano" nas listas de empréstimos, etapa "Veja o que a comunidade empresta" no "Primeiros passos" de comunidade, cartão "Como funciona" (com "Ocultar") para o convidado e uma frase de ajuda no topo das telas de administração | Trocar as palavras das situações; tutorial guiado | Avaliação de usabilidade (22/12/2026): as palavras já eram coerentes, mas não estavam explicadas; quem chega como membro, convidado ou administrador não tinha o guia que o dono tem (D71) |
| D86 | Os lembretes são gerados por uma rotina dentro da própria API: um laço que roda logo que ela sobe e depois a cada 10 minutos, nas comunidades ativas, só fora do modo desligado, recebe o momento atual como entrada e grava cada lembrete gerado junto com as mensagens (RN147) | Cron do sistema chamando um script; biblioteca de agendamento; gerar na própria ação | Um processo a menos para subir na demonstração e na publicação. Como cada lembrete é registrado na mesma transação da mensagem, rodar de novo, atrasado ou duas vezes ao mesmo tempo não repete aviso; receber o "agora" deixa os testes escolherem a data e a hora sem esperar o relógio. Na própria ação não serve: prazo e atraso acontecem sem clique de ninguém. Risco aceito: com a API parada (ex.: o plano gratuito do Render dormindo), o lembrete sai quando ela volta, dentro da janela |
| D87 | Lembrete de prazo 2 dias antes da data limite, avisos de atraso no 1º, no 4º e no 7º dia (no máximo 3) e geração só das 9h às 20h de Brasília (RN145–RN147) | 1 dia antes, às 9h; aviso de atraso todo dia até a devolução; qualquer hora | Escolha do dono (22/12/2026), seguindo a recomendação do Claude. Os 2 dias são os do "Vencem em breve" do painel (RN45), então o WhatsApp e a tela dizem a mesma coisa; 3 avisos espaçados (cada um só na sua faixa de 3 dias, para um atraso longo nunca receber de novo) lembram sem virar cobrança diária, que incomodaria quem pegou e aumentaria o risco de bloqueio do número (D73); depois do 7º dia o atraso continua visível no painel. A janela evita mensagens de madrugada e cobre a volta da API durante o dia |
| D88 | O dono vê o canal no próprio sistema: a situação do canal e os últimos avisos para o seu número em "Minha conta", e os avisos de cada empréstimo no detalhe dele, sem telefones (RN149, RN150) | Tela de administração com a fila inteira; só o log do servidor; mostrar "entregue" e "lido" (evento `message.ack` do WAHA) | Responde ao desafio ("o que o app mostra ao dono sobre avisos enviados e falhos" e "sessão caída fica visível") sem expor o telefone de outras pessoas: cada um vê o que foi para o próprio número e, no empréstimo, o que foi enviado sobre ele. Entregue e lido exigiriam guardar mais eventos do WhatsApp, sem pedido do dono |
| D89 | Mensagens e registros de lembrete são apagados após 90 dias (menos as pendentes), os identificadores de mensagens recebidas após 7 dias, e o código do chat não é guardado (RN151) | Guardar para sempre; apagar logo depois de enviar | LGPD: telefone e texto de mensagem são dados pessoais e só servem para mostrar os avisos recentes e não repetir lembretes; 90 dias cobrem um empréstimo longo com renovações. Apagar logo depois de enviar tiraria o histórico de "Minha conta" e do empréstimo. 7 dias bastam para reconhecer os reenvios do WAHA |
| D90 | Sem escolha de avisos por tipo: a conta tem um interruptor só ("Quero receber avisos pelo WhatsApp"), o contato tem o consentimento, e SAIR para tudo (RN129, RN132, RN152) | Escolher quais avisos receber (só lembretes, sem atraso, sem pedidos) | Responde "o dono pode desligar os avisos ou escolher quais quer?": pode desligar tudo a qualquer momento, na tela ou com SAIR. São poucos tipos, todos sobre empréstimos e pedidos da própria pessoa; escolher por tipo complicaria a tela e a regra sem pedido do dono |
| D91 | Tela "Sobre", no menu de toda conta (inclusive sem comunidade), com o resumo do que o sistema faz por perfil, um guia rápido, a legenda das situações, os avisos pelo WhatsApp e os dados do projeto; conteúdo fixo, com links só para as telas a que a conta tem acesso (HU43) | Tutorial guiado; manual em PDF fora do sistema; só o "Primeiros passos" do Início (D71) | Pedido do dono (22/12/2026): "uma breve apresentação dentro do próprio sistema, um menu chamado Sobre", com o resumo e um guia. Conteúdo fixo é simples de manter e funciona até sem comunidade; links só com acesso evitam levar a uma tela de "sem permissão" |

## 12. Questões em aberto

Nenhuma questão em aberto no momento.

**Perguntas do desafio "Um canal de WhatsApp no Empresta Aí" (seção 8 do material), respondidas em 22/12/2026:**

| Pergunta | Resposta | Onde |
| --- | --- | --- |
| Quem recebe avisos: só o dono, ou também o tomador? Com qual consentimento? | Os dois (e quem pediu um objeto). A conta liga os avisos em "Minha conta" (começa desligada); o contato sem conta só recebe se o dono marcou "A pessoa concordou em receber avisos pelo WhatsApp" (começa desmarcada); SAIR para tudo | RN129, RN132, RN133, RN152, D78 |
| Quanto tempo antes do prazo sai o lembrete? Em que horário? | 2 dias antes da data limite, gerado das 9h às 20h de Brasília (normalmente às 9h) | RN145, RN147, D87 |
| Com que frequência repete o aviso de atraso, e quando para? | No 1º, no 4º e no 7º dia de atraso, no máximo 3; para ao encerrar (devolução ou não devolução) ou cancelar o empréstimo | RN146, D87 |
| O dono pode desligar os avisos ou escolher quais quer? | Pode desligar tudo em "Minha conta" ou com SAIR; não há escolha por tipo | RN129, RN132, D90 |
| Quais comandos existem e qual o formato exato de cada um? | MENU, 1, 2, 3, 4, SAIR e VOLTAR, a mensagem inteira, sem diferenciar maiúsculas nem os espaços das pontas | RN135, RN136, RN132 |
| Como o sistema sabe que a mensagem vem do dono (vínculo do número ou do chat)? | Pelo telefone cadastrado na conta ou no contato, normalizado e comparado com e sem o 9º dígito; remetente `@lid` é convertido no número pelo WAHA; o código do chat não é guardado | RN131, RN135, RN151 |
| O que responde a um comando inválido, a um objeto que não existe ou a uma renovação que a regra não permite? | Mensagem que não é palavra-chave é ignorada, sem resposta; o menu não faz ações, só orienta com links, e as ações ficam nas telas, com as mensagens delas | RN135, RN136, D77 |
| Um comando pelo WhatsApp segue exatamente as mesmas regras da tela? | O menu mostra só o que a conta veria nas telas, e toda ação é feita na tela, com as mesmas regras | RN136, RN137, D77 |
| WAHA fora do ar ou sessão desconectada: o aviso se perde, entra numa fila ou aparece no app? | Entra numa fila na mesma gravação da ação; com o WAHA sem resposta ou a sessão caída, espera sem gastar tentativa e sai quando o canal volta; "Minha conta" mostra o canal fora do ar; só erro do WAHA com o canal no ar gasta as 3 tentativas | RN138, RN149 |
| O que o app mostra ao dono sobre avisos enviados e falhos? | A situação do canal e os últimos 20 avisos para o seu número em "Minha conta", e os avisos de cada empréstimo no detalhe dele, com "Enviada", "Aguardando" ou "Não entregue" | RN149, RN150, D88 |
| Quais dados do canal são guardados? Por quanto tempo? Como remover? | Telefone normalizado, texto, empréstimo e papel de cada mensagem, descadastro, registro dos lembretes e identificadores das mensagens recebidas; sem código do chat. Mensagens e lembretes por 90 dias, identificadores por 7 dias; SAIR, desligar ou apagar o telefone, desmarcar ou excluir o contato | RN151, D89 |
| Chip de teste (cuidado obrigatório do material) | Não haverá: o WAHA continua no número pessoal do dono, com o risco aceito e mitigado | D73, D75 |
| MCP: usar, estender ou recusar? | Recusado, com justificativa: as travas ficam no nosso transporte e são testadas sem rede | D74 |
