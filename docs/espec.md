# Empresta Aí — Especificação do MVP (v1.0)

Aluno: Victor de Sá Dantas | Data: 10/11/2026

Revisão de 01/12/2026: **Comunidades** (parte 1 do marketplace). A espec passa a ter comunidades, participação com aprovação, papéis e isolamento entre comunidades (RN96–RN108, HU27–HU30, D48–D60), e revisa as RN03, RN63–RN67, RN72, RN77, RN94 (removida) e as HU18–HU21 e HU26 (removida). Vale o que está nestas regras; onde um texto mais antigo ainda fala em perfil Dono ou Contato, leia "membro" (RN63).

## Resumo para avaliação

**O que é:** especificação, sem código, do MVP do Empresta Aí, um sistema web para o dono controlar os objetos que empresta e para quem pegou emprestado acompanhar o que está com ele. Tem 30 histórias de usuário (HU01–HU30), 108 regras de negócio (RN01–RN108, a RN94 foi removida), 60 decisões (D01–D60) e nenhuma questão em aberto. Todos os prompts usados estão em [prompts.md](prompts.md) (Prompts 01–14).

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
- O dono pode excluir qualquer empréstimo registrado por engano (RN60–RN62, HU17, D32).
- A lista de objetos mostra com quem cada objeto está (RN10, D33).
- Perfis de acesso (revistos pelas comunidades, abaixo): o administrador cadastra contas, define o que o perfil Dono pode fazer e pode ver e alterar os dados de qualquer conta (RN63–RN73, HU18–HU20, D34–D38, D45). Hoje os papéis são Administrador da plataforma, Administrador da comunidade e Membro (RN98, D53, D54).
- O visitante pode criar a própria conta, escolhendo a comunidade, e entra depois que o administrador dela aprova o cadastro (RN77, RN100, D41, D51; a escolha "Sou dono"/"Peguei emprestado" da D45 saiu, D53).
- Entrada com e-mail ou nome de usuário, e sessão que termina após 60 minutos sem uso (RN74–RN76, D39, D40).
- Foto opcional do objeto, para mostrar o estado dele, e cartões dos empréstimos em aberto na tela inicial (RN79, RN80, D43).
- Quem pegou emprestado também usa o sistema: o dono gera um código de convite no contato, a pessoa liga a conta dela a esse contato e vê, na área "Peguei emprestado", o que está com ela e o histórico, com os prazos do calendário do dono. Ela informa a devolução com uma foto obrigatória, e o dono confirma ou recusa (RN81–RN94, HU21–HU26, D44–D46).
- Observação do objeto, para detalhes técnicos (RN95), e datas não úteis em período, para feriados e recessos de vários dias (RN78, D47).
- Comunidades: o produto passa a ser contratado por grupos de pessoas (condomínio, empresa, escola). Um banco só, com a comunidade gravada em cada registro; uma conta pode participar de várias comunidades, com aprovação do administrador de cada uma; nenhuma comunidade vê nem altera dados de outra, garantido no código e pelo Row-Level Security do PostgreSQL; a plataforma (equipe de TI) cria as comunidades e indica os administradores (RN96–RN108, HU27–HU30, D48–D60).

**Onde olhar primeiro:** o risco principal está na lógica de datas. Ela está nas RN22–RN28 e na RN59, nos exemplos de vencimento efetivo da seção 7 e nos casos de borda da seção 9. Todos os exemplos com datas foram conferidos por script contra o calendário de 2026.

## 1. Visão

Quem empresta CDs, video games, livros e outros objetos para amigos costuma perder o controle de quem está com o quê e de quando o item deveria voltar. O Empresta Aí é um sistema web pessoal, usado principalmente no computador e inspirado no Anota Aí, para o dono dos objetos registrar o seu acervo, os seus contatos e cada empréstimo feito, da saída até a devolução ou perda. Para cada empréstimo, o sistema mostra a data limite e os dias que faltam e considera fins de semana e feriados antes de marcar atraso.

Quem pegou emprestado também pode entrar no sistema, com uma conta própria ligada ao contato que o dono cadastrou, para ver o que está com ele, de quem é e até quando, e para informar a devolução.

Proposta de valor do MVP: ao abrir o sistema, o dono sabe onde está cada objeto, quem está atrasado e o que vence nos próximos dias. O que não serve a isso fica para as próximas versões (seção 2.3).

## 2. Escopo

### 2.1 Dentro do escopo do MVP

- Entrada com e-mail ou nome de usuário e senha, saída, e fim automático da sessão após 60 minutos sem uso.
- Comunidades fechadas: a plataforma cria comunidades e indica os administradores; a conta participa de uma ou mais comunidades, com papel Administrador ou Membro e aprovação do administrador da comunidade; cada comunidade só vê os próprios dados (RN96–RN108).
- Papéis: Administrador da plataforma (acesso a tudo e a todos), Administrador da comunidade e Membro (RN98). A plataforma cadastra contas, desativa e reativa contas e redefine senhas; o administrador da comunidade aprova cadastros, suspende membros, escolhe as permissões dos papéis na comunidade e pode ver e alterar os dados de qualquer membro dela. O visitante cria a própria conta escolhendo a comunidade (RN77).
- Cadastro, consulta, edição e exclusão (CRUD) de objetos: nome, categoria, estado de conservação, observação opcional (RN95) e foto opcional (RN79). Objeto emprestado mostra com quem está e até quando.
- Cadastro, consulta, edição e exclusão de contatos (amigos para quem os objetos são emprestados).
- Convite do contato por código, para a pessoa ligar a conta dela ao contato, e desfazer a ligação (RN81–RN85).
- Área "Peguei emprestado", só de leitura, com os empréstimos em aberto e o histórico dos contatos ligados à conta, de um ou mais donos (RN86–RN88).
- Devolução informada por quem pegou emprestado, com foto obrigatória, que o dono confirma ou recusa; foto opcional da devolução registrada pelo dono (RN89–RN93).
- (Removido pelas comunidades) A passagem de "Contato" para "Dono" (RN94) deixou de existir: não há mais perfis Dono e Contato, e todo membro empresta e pega emprestado (RN63, D53).
- Registro de empréstimo: objeto, contato, data do empréstimo, prazo em dias e observação opcional, com a data limite exibida junto com os dias faltantes.
- Vencimento às 23:59 do horário de Brasília, com tolerância de fim de semana, feriado nacional e pontos facultativos escolhidos pelo dono antes de considerar atraso.
- Configuração, pelo dono, de quais pontos facultativos (Carnaval, Quarta-feira de Cinzas e Corpus Christi) contam como dias não úteis, a partir de uma sugestão do sistema, e cadastro de outras datas não úteis da conta, como feriados estaduais e municipais, de um dia ou em período (RN78).
- Renovação de empréstimo vigente.
- Bloqueio da renovação do empréstimo atrasado e de novos empréstimos para o contato que tem empréstimo atrasado; os outros empréstimos em dia desse contato continuam renováveis.
- Exclusão, com confirmação, de empréstimo registrado por engano, em aberto ou encerrado.
- Registro de devolução, com data e estado de conservação no retorno, inclusive devolução antecipada por necessidade do dono.
- Registro de perda ou não devolução, com a data em que o objeto deveria ter sido devolvido e o motivo.
- Lista de empréstimos com filtro por situação: vigente, atrasado e encerrado.
- Painel na tela inicial com os empréstimos que vencem em breve (até 2 dias antes da data limite) e os atrasados, e cartões dos empréstimos em aberto com a foto do objeto (RN80).
- Histórico de cada objeto: empréstimos, contatos, datas, tempo emprestado e atrasos.

### 2.2 Fora do escopo

- Para quem pegou emprestado: pedir renovação, conversar com o dono pelo sistema ou alterar qualquer dado além de informar a devolução (RN89). A ligação da conta ao contato é só por convite (RN81, D44), nunca pelo e-mail.
- Confirmação do e-mail das contas.
- Avisos ou alertas enviados aos contatos.
- Cobrança, multa ou qualquer transação financeira, inclusive por perda ou atraso.
- Limite máximo de prazo ou de quantidade de renovações.
- Empréstimo de um mesmo objeto para mais de uma pessoa ao mesmo tempo.
- Compartilhamento de acervo entre contas e qualquer coisa entre comunidades (vitrine, reputação: etapa 2 do produto).
- Escolha do papel pelo visitante: quem cria a conta é sempre Membro, com participação pendente (RN77). A própria comunidade se cadastrar sozinha (quem cria é a plataforma, RN96).
- O dono ver dados da conta de quem pegou emprestado, além de saber que o contato "Usa o sistema" (RN82).
- Permissões diferentes para membros do mesmo papel e papéis além de Administrador e Membro.
- Exclusão de conta (a conta é desativada, e os dados ficam guardados).
- Aplicativo nativo para celular. No celular, o sistema pode ser aberto pelo navegador, mas sem layout próprio para tela pequena.

### 2.3 Próximas versões (fora do MVP)

- **v1.1:** outras fotos do objeto (a foto da devolução já está no MVP, RN89–RN93); notificação do navegador às 20:00 para empréstimos atrasados; recuperação de senha por e-mail; objeto extraviado que reaparece e volta a ficar disponível.
- **v2.0:** reserva de objeto para um contato, com a renovação condicionada à ausência de reserva no período (regra pedida no Prompt 02); feriados estaduais e municipais, se forem necessários.
- **Marketplace (partes seguintes das comunidades):** vitrine entre comunidades, pedido de empréstimo, fila de reserva, conversa entre membros sobre um objeto, integração com WhatsApp; depois, aluguel pago (cobrança, planos e pagamento). Nada disso faz parte desta revisão.

## 3. Glossário

- **Dono:** membro que é proprietário dos objetos que cadastrou. Todo membro é dono dos próprios objetos (RN63).
- **Comunidade:** grupo fechado de pessoas (condomínio, empresa, escola) que empresta e pega emprestado entre si. Tem dados próprios, que nenhuma outra comunidade vê (RN96, RN99).
- **Participação:** vínculo de uma conta com uma comunidade, com papel e situação (RN97).
- **Situação da participação:** Pendente (aguardando o administrador da comunidade), Aprovada ou Suspensa (RN97).
- **Administrador da plataforma:** conta da equipe de TI que desenvolve e opera o sistema. Acesso a tudo e a todos: cria comunidades, indica administradores, cadastra contas (RN98).
- **Administrador da comunidade:** papel de uma conta numa comunidade. Administra tudo dentro dela (cadastros, membros, permissões, suporte na RN72) e não vê nada de fora (RN98).
- **Membro:** papel de uma conta numa comunidade: empresta e pega emprestado dentro dela (RN98).
- **Conta:** acesso ao sistema, identificado por e-mail ou nome de usuário e senha. Uma conta por pessoa, que pode participar de várias comunidades (RN97); em cada uma tem o próprio acervo.
- **Nome de usuário:** identificação curta e única da conta, aceita na entrada no lugar do e-mail (RN74, RN75).
- **Sessão:** período em que a pessoa fica conectada depois de entrar. Termina após 60 minutos sem nenhuma ação (RN76).
- **Papel:** tipo de acesso da conta numa comunidade: Administrador ou Membro (RN63, RN98). Substitui os antigos perfis Administrador, Dono e Contato.
- **Quem pegou emprestado:** membro com conta ligada a um contato de outro membro por convite (RN82). Usa a área "Peguei emprestado" (RN86), como qualquer membro; o antigo perfil Contato não existe mais (RN63).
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

## 4. Atores e permissões

| Ator | Pode fazer | Não pode fazer |
| --- | --- | --- |
| Visitante (sem login) | Entrar; buscar comunidades pelo nome; criar a própria conta escolhendo a comunidade, que fica pendente até o administrador dela aprovar (RN77) | Ver ou alterar qualquer dado (RN01); escolher o papel ou criar conta administradora (RN77); criar comunidade (RN96) |
| Administrador da plataforma (com login) | Acesso a tudo e a todos (RN98): criar, renomear, ativar e desativar comunidades e indicar os administradores (RN96, RN104); cadastrar contas, redefinir senhas, desativar e reativar contas, dar e tirar a condição de administrador da plataforma (RN64, RN106); em qualquer comunidade, aprovar, recusar e suspender participações e escolher as permissões dos papéis; trabalhar nos dados de um membro (RN72, RN105); nas comunidades em que participa, fazer tudo o que o membro faz; sair | Desativar ou rebaixar o último administrador da plataforma ativo (RN67, RN106); excluir conta; ler dados de várias comunidades de uma vez: o isolamento vale também para ele (RN99); as mesmas restrições de negócio do dono (RN05–RN62) |
| Administrador da comunidade (com login) | Dentro da própria comunidade: aprovar e recusar cadastros pendentes, suspender e reativar membros, promover e rebaixar administradores (RN100, RN101, RN104); escolher as permissões dos papéis (RN68); ver e alterar objetos, contatos e empréstimos de qualquer membro dela (RN72); tudo o que o membro faz; sair | Ver ou alterar qualquer coisa de outra comunidade (RN99); ver de quais outras comunidades um membro participa (RN98); desativar a conta de alguém ou redefinir a senha (RN64); suspender ou rebaixar o último administrador da comunidade (RN101); criar comunidade (RN96) |
| Membro (com login) | Em cada comunidade em que está aprovado: gerenciar objetos, contatos, empréstimos, renovações, devoluções e registros de não devolução da própria participação; ver o painel e os históricos; escolher as datas não úteis (RN57, RN78); excluir empréstimo registrado por engano (RN60); gerar convite e desfazer a ligação de um contato (RN81, RN83); confirmar ou recusar a devolução informada (RN91, RN92); usar a área "Peguei emprestado" (RN84, RN86, RN89); pedir para participar de outra comunidade (RN103); escolher a comunidade em que trabalha (RN102); sair. As ações de cadastro, alteração e exclusão dependem das permissões do papel Membro na comunidade (RN68) | Ver dados de outra conta ou de outra comunidade (RN03, RN99); fazer ação que o administrador da comunidade não permitiu (RN71); gerenciar contas, participações e permissões (RN64, RN100); excluir objeto ou contato com empréstimo em aberto (RN09, RN11); renovar empréstimo atrasado (RN29); emprestar objeto extraviado (RN41); emprestar para contato com empréstimo atrasado (RN20); registrar empréstimo retroativo sobreposto a um empréstimo anterior (RN16); ver o nome, telefone, e-mail ou observação que o dono cadastrou para o contato ligado a ele (RN88) |
| Contato sem conta ligada | Nada no sistema; aparece apenas como dado cadastrado pelo dono | Acessar, visualizar ou alterar qualquer informação; receber avisos |

## 5. Regras de negócio

Cada regra numerada, atômica e testável.

**Acesso**

- RN01 — Todo acesso ao sistema exige login, exceto a tela de entrar, a de criar a própria conta (RN77) e a busca de comunidades que ela usa. Sem login, o sistema mostra apenas a tela de entrar; qualquer outro endereço leva para ela, e o servidor recusa todo pedido de dados sem login.
- RN02 — Para cadastrar uma conta, são obrigatórios um e-mail válido, ainda não usado por outra conta, um nome de usuário (RN74), uma senha inicial com pelo menos 8 caracteres e, no cadastro feito pela plataforma, a comunidade e o papel iniciais (RN64). *(Revista: no lugar do perfil, a comunidade e o papel.)*
- RN03 — *(Revista pelas comunidades.)* Cada conta vê e altera apenas os objetos, contatos e empréstimos da própria participação, na comunidade em que está trabalhando (RN99). O administrador da comunidade vê e altera os de qualquer membro dela (RN72); o administrador da plataforma, os do membro que escolher, em qualquer comunidade (RN105). Nenhuma conta vê dados de outra comunidade. Quem pegou emprestado vê, na área "Peguei emprestado", só os empréstimos dos contatos ligados à conta (RN86–RN88).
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

**Exclusão de empréstimo**

- RN60 — O dono pode excluir qualquer empréstimo, em aberto ou encerrado, para corrigir um registro feito por engano. A exclusão exige confirmação ("Excluir o empréstimo de [objeto] para [contato]? Ele sai do histórico e não pode ser recuperado.") e remove também as renovações desse empréstimo.
- RN61 — Depois da exclusão, tudo o que depende de empréstimos é recalculado como se ele nunca tivesse existido: status do objeto (RN10), bloqueio do contato (RN20), última devolução usada na RN16, painel (RN44) e histórico do objeto (RN50).
- RN62 — A exclusão não altera o estado de conservação atual do objeto. Se a devolução excluída tiver mudado esse estado (RN35), o dono corrige editando o objeto.

**Papéis, contas, comunidades e permissões**

- RN63 — *(Revista pelas comunidades.)* O acesso a dados acontece sempre dentro de uma comunidade, e em cada uma a conta tem um papel: Administrador ou Membro (RN97). Além disso, a conta pode ser administradora da plataforma (RN98, RN106), o que não é um papel de comunidade. Os perfis Dono e Contato deixaram de existir: todo membro empresta, pega emprestado e usa a área "Peguei emprestado" (RN86), conforme as permissões do papel dele na comunidade (RN68). Depois de entrar, a conta vai para a tela inicial da comunidade em que está trabalhando (RN102). Pedido de dados sem comunidade, ou numa comunidade em que a conta não está aprovada, é recusado com "Você não tem permissão para esta ação" (RN99).
- RN64 — *(Revista pelas comunidades.)* Só a plataforma cadastra contas para outras pessoas (sempre com uma comunidade e um papel iniciais, e a participação já Aprovada), redefine a senha (mínimo de 8 caracteres, RN02), desativa e reativa contas e dá ou tira a condição de administrador da plataforma (RN106). O visitante só cria a própria conta, como Membro pendente (RN77). O administrador da comunidade **nunca** mexe na conta (desativar, senha), porque isso derrubaria a pessoa nas outras comunidades: ele só mexe na participação (RN100, RN101).
- RN65 — A primeira conta de administrador da plataforma é criada na instalação do sistema, fora das telas, com e-mail e senha definidos na configuração do servidor. *(Revista: a conta criada assim é administradora da plataforma.)*
- RN66 — Conta desativada (pela plataforma) não entra no sistema: com e-mail e senha corretos, o sistema exibe "Conta desativada. Fale com o administrador do sistema" (403, não 401); com e-mail ou senha errados, vale a RN04. Quem estava conectado com a conta perde o acesso na próxima ação. Os objetos, contatos e empréstimos da conta desativada ficam guardados e voltam com a reativação. A suspensão de um membro (RN101) é outra coisa: vale só na comunidade que a decidiu.
- RN67 — *(Revista pelas comunidades.)* O sistema não permite desativar a última conta de administrador da plataforma ativa nem tirar dela essa condição. A tentativa é recusada com "É preciso manter pelo menos um administrador da plataforma ativo" (RN106). A regra equivalente para cada comunidade é a RN101, com "É preciso manter pelo menos um administrador na comunidade". A mensagem antiga, "É preciso manter pelo menos um administrador ativo", deixou de existir.
- RN68 — Quem administra a comunidade (o administrador dela ou a plataforma) escolhe, em uma lista fixa, quais ações o papel Membro pode fazer **naquela comunidade**: cadastrar objeto (HU02), editar objeto (HU04), excluir objeto (HU05), cadastrar contato (HU06), editar contato e excluir contato (HU07), registrar empréstimo (HU08), renovar empréstimo (HU09), registrar devolução (HU10), registrar não devolução (HU11), escolher os pontos facultativos (HU16) e excluir empréstimo (HU17). A escolha vale para todos os membros da comunidade e não afeta nenhuma outra. *(Revista: era por perfil Dono, único para o sistema.)*
- RN69 — Todas as permissões da RN68 começam permitidas, inclusive numa comunidade nova (a criação da comunidade grava os padrões, RN96). Uma mudança vale imediatamente para todos os membros da comunidade, inclusive os que estão conectados.
- RN70 — Consultar objetos, contatos, empréstimos, painel e histórico é sempre permitido ao membro, na própria participação. O papel Administrador tem sempre todas as permissões da RN68 e não pode ser restringido nelas.
- RN71 — Quando uma ação não é permitida, a opção não aparece na tela. Se o pedido chegar mesmo assim, é recusado com "Você não tem permissão para esta ação" e nada é salvo.
- RN72 — *(Revista pelas comunidades.)* O administrador da comunidade (ou a plataforma) escolhe em qual conta de membro dela vai trabalhar, inclusive a própria: só vale conta com participação Aprovada na comunidade do pedido, e conta de fora é tratada como inexistente ("Conta não encontrada"). O sistema mostra o e-mail da conta escolhida em todas as telas de dados. Todas as regras de objetos, contatos e empréstimos (RN05–RN62) valem para a conta escolhida, inclusive os pontos facultativos dela (RN57). Para a plataforma numa comunidade em que não participa, vale a RN105.
- RN73 — Um empréstimo liga sempre um objeto e um contato da mesma conta e da mesma comunidade (RN99).
- RN94 — *(Removida.)* "Quero emprestar meus objetos" perdeu o sentido: não há mais perfis Dono e Contato, e todo membro empresta (RN63, D53). O número fica reservado, para não renumerar as demais regras.

**Comunidades, participação e isolamento**

- RN96 — A comunidade tem nome obrigatório e único, sem diferenciar maiúsculas de minúsculas, e pode estar ativa ou desativada. Só a plataforma cria comunidades, renomeia, ativa e desativa. Mensagens: "Informe o nome da comunidade" (nome vazio) e "Já existe uma comunidade com este nome". A comunidade nova nasce com as permissões padrão (RN69) e sem administrador; o primeiro é indicado pela plataforma (RN104). Comunidade desativada deixa de aceitar entrada, pedidos de participação e busca: ninguém trabalha nela, mas os dados ficam guardados e voltam com a reativação. A busca pública de comunidades devolve só nome (e identificador) das ativas cujo nome contém o texto digitado, sem diferenciar maiúsculas, a partir de 3 letras (menos que isso, lista vazia), em ordem de nome e com no máximo 10.
- RN97 — A participação liga uma conta a uma comunidade, com papel (Administrador ou Membro) e situação: Pendente (pediu, aguarda o administrador da comunidade), Aprovada ou Suspensa. É única por conta e comunidade. Só a participação Aprovada, em comunidade ativa, dá acesso a dados. A participação guarda quando foi pedida e quem a decidiu. Os pontos facultativos de cada conta (RN57, RN58) e as datas não úteis (RN78) são **por participação/comunidade**: o calendário do dono é por comunidade, e as regras de devolução (RN25–RN28) seguem o calendário do dono.
- RN98 — Há três papéis. **Administrador da plataforma**: a equipe de TI, com acesso a tudo e a todos; cria comunidades, indica administradores, cadastra e gerencia contas (RN64) e trabalha em qualquer comunidade. **Administrador da comunidade**: administra tudo dentro da própria comunidade (cadastros, membros, permissões, suporte da RN72) e não vê nada de fora dela; em particular, não vê de quais outras comunidades um membro participa. **Membro**: empresta e pega emprestado nas comunidades em que foi aprovado. O administrador da comunidade não desativa a conta de ninguém nem redefine senha (RN64).
- RN99 — **Isolamento.** Uma comunidade nunca vê nem altera dados de outra, nem é influenciada por ela: usuários, objetos, empréstimos, bloqueios, permissões, nada. Vale por duas camadas, e nenhuma depende da outra. (1) No código: todo pedido de dados informa a comunidade em que a conta trabalha (cabeçalho `X-Comunidade`); o sistema confere que a conta tem participação Aprovada nela, em comunidade ativa, ou que é administradora da plataforma; sem isso, 403 "Você não tem permissão para esta ação" (a mesma mensagem, para não revelar se a comunidade existe); toda consulta filtra também pela comunidade; id de outra comunidade é tratado como inexistente (404); `?conta=` só aceita conta aprovada na comunidade do pedido. (2) No banco: Row-Level Security em todas as tabelas de dados, que recusa linhas de outra comunidade mesmo numa consulta que esqueceu o filtro. Não há exceção para a plataforma: dentro de uma comunidade ela trabalha como os outros, e nenhuma tela lê dados de várias comunidades de uma vez.
- RN100 — **Aprovação.** O administrador da comunidade (ou a plataforma) vê a lista "Cadastros pendentes" (nome de usuário, e-mail, data do pedido) e aprova ou recusa. Com cadastros pendentes, o painel dele mostra um destaque que leva à lista. Aprovar dá acesso, com papel Membro (ou outro, se escolhido na aprovação). Recusar apaga a participação, e a pessoa pode pedir de novo. Só se recusa participação pendente: "Só é possível recusar cadastros pendentes" (409).
- RN101 — **Suspensão e último administrador.** O administrador da comunidade (ou a plataforma) suspende e reativa membros: o suspenso deixa de entrar naquela comunidade, e os objetos, contatos e empréstimos dele ficam guardados e voltam com a reativação. O papel só muda em participação Aprovada (ou junto da aprovação). Não é possível suspender, rebaixar ou remover o **último administrador aprovado** da comunidade: "É preciso manter pelo menos um administrador na comunidade" (409). Quem está suspenso e tenta pedir participação de novo recebe "Sua participação nesta comunidade está suspensa. Fale com o administrador da comunidade" (409).
- RN102 — **Comunidade em que se trabalha.** Quem participa de mais de uma comunidade (e a plataforma, que vê todas as ativas) escolhe em qual está trabalhando, num seletor discreto do menu lateral, antes de "Trabalhando na conta" (RN72). A escolha fica guardada na sessão do navegador; trocar de comunidade volta para o Início e zera a conta de trabalho. Todas as telas de dados (Início, Objetos, Contatos, Empréstimos, Configurações, Peguei emprestado) mostram só a comunidade escolhida. Ao entrar com mais de uma, começa na última usada ou, sem registro, na primeira por nome. Telas: "Membros" (administrador da comunidade), "Comunidades" e "Contas" (plataforma) e "Minhas comunidades" (todos, com a situação de cada uma).
- RN103 — **Participar de outra comunidade.** A conta logada pede participação em outra comunidade, com a mesma busca da criação de conta (RN96); nasce Pendente, papel Membro. Pedir numa comunidade em que já está Pendente ou Aprovada não faz nada de novo; Suspensa: mensagem da RN101; depois de recusada, pode pedir de novo. Comunidade vazia, inexistente ou inativa: "Escolha a comunidade". Quem entra sem nenhuma participação ativa (todas recusadas, suspensas ou em comunidades desativadas) e não é da plataforma vê só a tela "Participar de uma comunidade".
- RN104 — **Administradores.** O primeiro administrador de uma comunidade nova é indicado pela plataforma, na tela Comunidades, por e-mail ou nome de usuário: uma conta existente ganha na hora participação Aprovada como Administrador; se a conta não existe, "Conta não encontrada", e a plataforma pode cadastrá-la na tela Contas já com essa participação (RN64). Depois, o administrador da comunidade (ou a plataforma) promove e rebaixa **só membros já Aprovados** dela.
- RN105 — **Plataforma numa comunidade em que não participa.** Usa as permissões do papel Administrador daquela comunidade e não tem dados próprios ali: cadastra e altera só nos dados de um membro escolhido em "Trabalhando na conta". Sem conta escolhida, as telas de dados juntam os membros, e cadastrar pede a escolha: "Escolha a conta em que vai trabalhar" (422). Ela não aparece na lista de Membros nem em "Trabalhando na conta" dessa comunidade, a não ser que participe dela.
- RN106 — **Administrador da plataforma.** Só outro administrador da plataforma dá ou tira essa condição, na tela Contas. Não é possível desativar nem rebaixar o último administrador da plataforma ativo: "É preciso manter pelo menos um administrador da plataforma ativo" (409, RN67).
- RN107 — **Convites dentro da comunidade.** Contatos, convites e ligações (RN81–RN85) são da comunidade. O código de convite só vale dentro da comunidade em que a pessoa está trabalhando; o de outra comunidade dá "Código de convite inválido ou expirado", sem revelar que ela existe. A tela "Tenho um código" lembra em qual comunidade a pessoa está. A área "Peguei emprestado" mostra só os empréstimos da comunidade escolhida.
- RN108 — **Migração dos dados atuais.** O banco existente é migrado sem perda e de forma repetível: cria-se a "Comunidade inicial" se não houver comunidade; cada conta ganha participação Aprovada nela (conta Administrador: papel Administrador e administrador da plataforma; Dono e Contato: Membro), levando os pontos facultativos; todos os dados e as permissões atuais (Administrador para Administrador, Dono para Membro) vão para ela; o Row-Level Security é ligado por último. O administrador criado na instalação (RN65) é administrador da plataforma.

**Entrada e sessão**

- RN74 — Toda conta tem um nome de usuário, escolhido no cadastro: pela plataforma (RN64) ou pelo visitante que cria a própria conta (RN77). É obrigatório, único sem diferenciar maiúsculas de minúsculas e tem de 3 a 30 caracteres, só com letras sem acento, números, ponto, hífen ou sublinhado. Erros: "Já existe uma conta com este nome de usuário" e "O nome de usuário deve ter de 3 a 30 caracteres: letras sem acento, números, ponto, hífen ou sublinhado".
- RN75 — Para entrar, a pessoa informa o e-mail ou o nome de usuário da conta, mais a senha. Maiúsculas e minúsculas no e-mail e no nome de usuário não fazem diferença.
- RN76 — A sessão termina após 60 minutos sem nenhuma ação no sistema. Cada ação que consulta ou altera dados (abrir uma lista, salvar, excluir etc.) recomeça a contagem de 60 minutos. Ao fim desse tempo, o sistema volta sozinho para a tela de entrar com a mensagem "Sua sessão expirou. Entre novamente", e qualquer pedido feito com a sessão vencida é recusado sem salvar nada.
- RN77 — *(Revista pelas comunidades.)* Na tela de entrar, o visitante pode criar a própria conta: e-mail, nome de usuário (RN74), senha, confirmação da senha e **Comunidade**, um campo de busca que mostra as comunidades ativas cujo nome contém o texto digitado, a partir de 3 letras (RN96). E-mail e senha seguem a RN02. A escolha "Sou dono"/"Peguei emprestado" e o código do convite saem da criação de conta (o código continua em "Tenho um código", RN84). Se a confirmação for diferente da senha, o sistema exibe "As senhas não conferem"; comunidade vazia, inexistente ou inativa: "Escolha a comunidade". Os erros de preenchimento aparecem juntos e nada é salvo; só sem eles o sistema confere e-mail e nome de usuário já usados (RN02, RN74). A conta nasce ativa, com **participação Pendente e papel Membro** (RN97); o visitante não escolhe o papel nem cria conta administradora; os campos de tipo, código de convite e perfil não existem (enviá-los dá "Dados inválidos"). Depois de criar, o sistema mostra "Cadastro enviado. Aguarde a aprovação do administrador da comunidade <nome>.", sem entrar automaticamente. **Entrar:** com ao menos uma participação Aprovada em comunidade ativa, a pessoa entra (RN102); só com participações Pendentes (e sem ser da plataforma), "Seu cadastro ainda está aguardando aprovação" (401) e não entra; sem nenhuma participação ativa e sem ser da plataforma, entra só na tela "Participar de uma comunidade" (RN103); conta desativada: RN66.

**Convite e ligação do contato**

- RN81 — Na lista de contatos, o dono clica em "Gerar convite" e vê o código e a validade ("Vale até DD/MM/AAAA, para uma única vez."); o botão "Copiar código" copia só o código, para o dono mandar ao amigo. O código tem 8 caracteres, só letras maiúsculas e números, sem os que se confundem (0, O, 1, I e L), e é exibido no formato XXXX-XXXX. Vale por 7 dias a partir da geração e uma única vez. Enquanto vale, o convite aparece de novo ao abrir o contato ("Ver convite"). Gerar de novo troca o código: o anterior deixa de valer. Gerar convite e desfazer a ligação (RN83) seguem a permissão de editar contato.
- RN82 — Quando a pessoa usa o código (RN84), o contato do convite fica ligado à conta dela, e o convite deixa de valer. O contato ligado mostra a indicação "Usa o sistema" e o botão "Desfazer ligação", e não tem "Gerar convite": o pedido é recusado com "Este contato já usa o sistema. Desfaça a ligação para gerar outro convite". Um contato liga a no máximo uma conta; uma conta pode estar ligada a contatos de vários donos, mas a no máximo um contato de cada dono. A ligação vale para todo o histórico do contato, inclusive os empréstimos anteriores a ela.
- RN83 — O dono desfaz a ligação pelo botão "Desfazer ligação", com confirmação ("Desfazer a ligação de "<contato>" com a conta que usa o sistema? Essa conta deixará de ver os empréstimos deste contato, inclusive o histórico. Para ligar de novo, gere outro convite."). Desfeita a ligação, a conta deixa de ver todos os empréstimos daquele contato, em aberto e encerrados, e o convite pendente, se houver, é apagado. Excluir o contato (RN54) também desfaz a ligação, e os empréstimos dele somem da área "Peguei emprestado".
- RN84 — Quem pegou emprestado informa o código na área "Peguei emprestado", pelo botão "Tenho um código" (o código não é mais pedido na criação de conta, RN77), dentro da comunidade em que está trabalhando (RN107). O código é aceito com letras minúsculas, espaços e com ou sem o hífen. Ligada a conta, aparece "Agora você vê o que pegou emprestado de <nome de usuário do dono>." Mensagens: "Informe o código do convite" (vazio); "Código de convite inválido ou expirado" (mesma mensagem para código inexistente, vencido, já usado, trocado ou de contato com ligação desfeita, para não dar pistas); "Você não pode usar o convite de um contato seu"; "Sua conta já está ligada a um contato deste dono". Usar o código segue a permissão de cadastrar do módulo "Peguei emprestado".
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
- RN93 — Ao registrar a devolução (RN32–RN37), mesmo sem aviso — por exemplo, de contato que não usa o sistema —, o dono pode anexar uma foto da devolução, opcional, com as regras e mensagens da RN79. A foto da devolução aparece, ao lado da foto do objeto, no detalhe do empréstimo e no histórico do objeto (RN51), para o dono, e no detalhe do empréstimo, para quem pegou emprestado (RN87). Ela é excluída junto com o empréstimo (RN60) ou o objeto (RN56).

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

### HU17 — Excluir empréstimo registrado por engano

Como dono, quero excluir um empréstimo que registrei errado, para manter o controle do acervo fiel ao que aconteceu de fato.
Regras relacionadas: RN10, RN16, RN20, RN60, RN61, RN62
Critérios de aceite:

- Cenário: excluir empréstimo em aberto
  Dado que registrei "Dom Casmurro" para "Bruno Lima", mas quem pegou foi "Ana Souza"
  Quando excluo esse empréstimo e confirmo
  Então o empréstimo não aparece mais na lista nem no histórico de "Dom Casmurro"
  E "Dom Casmurro" volta a "Disponível", e posso registrá-lo para "Ana Souza"
- Cenário: desistir na confirmação
  Dado que escolhi excluir um empréstimo
  Quando cancelo a confirmação
  Então nada muda
- Cenário: devolução registrada por engano
  Dado que "Dom Casmurro" foi emprestado a "Ana Souza" em 02/11/2026 com prazo de 15 dias e registrei a devolução por engano, mas o livro continua com ela
  Quando excluo esse empréstimo e registro de novo o empréstimo para "Ana Souza" com data 02/11/2026 e prazo de 15 dias
  Então o empréstimo fica em aberto com data limite 17/11/2026
- Cenário: exclusão libera o contato
  Dado que o único empréstimo atrasado de "Bruno Lima" foi registrado por engano
  Quando excluo esse empréstimo e confirmo
  Então "Bruno Lima" volta a poder receber novos empréstimos
- Cenário: estado de conservação não volta sozinho
  Dado que uma devolução registrada por engano mudou o estado de "Abbey Road" de "Ótimo" para "Regular"
  Quando excluo esse empréstimo
  Então "Abbey Road" continua com estado "Regular" até eu editar o objeto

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

Como pessoa que ainda não tem conta, quero criar a minha conta escolhendo a comunidade a que pertenço, para o administrador dela me aprovar e eu emprestar e pegar emprestado com os outros membros.
Regras relacionadas: RN63, RN77, RN96, RN97, RN100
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
- Cenário: sem perfil nem código no cadastro
  Dado que estou criando uma conta
  Então não vejo a escolha "Sou dono"/"Peguei emprestado" nem o campo "Código do convite"
  E, se o pedido chegar com tipo, perfil ou código de convite, é recusado com "Dados inválidos"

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
Regras relacionadas: RN96, RN101, RN103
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
  Então vejo só a tela "Participar de uma comunidade", com a mesma busca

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

## 7. Estados do empréstimo

Os estados Ativo e Atrasado são calculados a partir do momento atual (horário de Brasília) e do vencimento efetivo. Devolvido e Não devolvido são estados finais gravados pelo dono.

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
| Ativo / Atrasado / Devolvido / Não devolvido | Dono exclui o empréstimo e confirma | Empréstimo removido | RN60, RN61 |
| Devolvido / Não devolvido | Qualquer evento, exceto a exclusão | Sem mudança (estado final) | RN29, RN32, RN38 |

Correspondência com o filtro da lista (RN42): Ativo → Vigente; Atrasado → Atrasado; Devolvido e Não devolvido → Encerrado.

A devolução informada (RN89, RN90) não é um estado: é um aviso que fica junto do empréstimo em aberto até o dono confirmar ou recusar. Enquanto ele está pendente, o empréstimo pode passar de Ativo a Atrasado como qualquer outro; na confirmação, porém, os dias de atraso são contados até a data informada (RN91). O registro de não devolução e a exclusão descartam o aviso pendente.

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
| criado_em | data e hora | sim | gerado pelo sistema |

**Comunidade** (RN96)

| Atributo | Tipo | Obrigatório | Observação |
| --- | --- | --- | --- |
| id | identificador | sim | gerado pelo sistema |
| nome | texto | sim | único sem diferenciar maiúsculas (RN96) |
| ativa | booleano | sim | começa ativa; comunidade desativada não aceita entrada nem pedidos (RN96) |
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

**Isolamento:** todas as tabelas de dados abaixo (objeto, foto do objeto, contato, convite, empréstimo, renovação, aviso de devolução, foto da devolução, tentativa de código, data não útil, ajustes e datas editadas de ponto facultativo e permissões) têm também `comunidade_id` (obrigatório, referência a Comunidade) e política de Row-Level Security (RN99). Conta, Comunidade e Participação ficam fora do RLS e são filtradas no código.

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
| ip | texto | não | endereço de rede de quem informou o código; a criação de conta não pede código, então não grava tentativa |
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

Valores calculados, não gravados: vencimento efetivo (RN26), situação (se `encerramento` estiver preenchido, vale o seu valor; senão, Atrasado se o vencimento efetivo já passou; senão, Ativo), dias faltantes (RN23), dias de atraso de empréstimo em aberto (RN28), tempo emprestado (RN52) e prazo próximo (RN45).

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
| emprestimo_id | referência a Empréstimo | sim | no máximo um aviso por empréstimo; excluído junto com o empréstimo |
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
| emprestimo_id | referência a Empréstimo | sim | uma foto por empréstimo; excluída junto com o empréstimo |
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
- Contato 1 — 0..1 Convite do contato (RN81)
- Conta (de quem pegou emprestado) 0..1 — N Contato ligado (RN82): um contato liga a no máximo uma conta; uma conta liga a contatos de vários donos, no máximo um de cada
- Empréstimo 1 — N Renovação (as renovações são excluídas junto com o empréstimo, RN60)
- Empréstimo 1 — 0..1 Aviso de devolução (RN89) e 1 — 0..1 Foto da devolução (RN93), excluídos junto com o empréstimo

## 9. Casos de borda e erros

| Situação | Comportamento esperado | Regra |
| --- | --- | --- |
| Acessar uma tela de dados sem login (ex.: pelo endereço da lista de objetos) | Redireciona para a tela de entrar | RN01 |
| Cadastrar conta com e-mail já usado | "Já existe uma conta com este e-mail" | RN02 |
| Cadastrar conta com nome de usuário já usado, mesmo com outras maiúsculas | "Já existe uma conta com este nome de usuário" | RN74 |
| Entrar com e-mail ou nome de usuário inexistente, ou senha errada | "Usuário ou senha incorretos" | RN04 |
| 60 minutos sem nenhuma ação, com a tela aberta | Volta para a tela de entrar: "Sua sessão expirou. Entre novamente" | RN76 |
| Pedido enviado com sessão vencida (ex.: tela aberta em outra aba) | Recusado, nada é salvo, e a tela volta para a de entrar | RN76 |
| Visitante tenta escolher o papel ou mandar tipo, perfil ou código de convite no cadastro (ex.: chamando o servidor direto) | Recusado com "Dados inválidos"; a conta criada pelo visitante é sempre Membro, com participação pendente | RN77 |
| Criar conta sem comunidade, ou com comunidade inexistente ou desativada | "Escolha a comunidade", junto com os outros erros de preenchimento; nada é salvo | RN77 |
| Entrar com conta que só tem participação pendente | "Seu cadastro ainda está aguardando aprovação"; não entra | RN77, RN100 |
| Entrar sem nenhuma participação ativa (recusadas, suspensas ou em comunidades desativadas) | Entra só na tela "Participar de uma comunidade" | RN77, RN103 |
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
| Pedido de dados sem comunidade, ou com comunidade em que a conta está pendente, suspensa, não participa ou que foi desativada (ex.: cabeçalho forjado) | "Você não tem permissão para esta ação"; não revela se a comunidade existe | RN99 |
| Id de objeto, contato, empréstimo, foto ou data de outra comunidade, estando em outra | Tratado como inexistente; nada muda na outra comunidade | RN99 |
| `?conta=` de uma conta que não participa da comunidade do pedido | "Conta não encontrada" | RN72, RN99 |
| Consulta ao banco sem filtro de comunidade (ex.: um filtro esquecido numa rota nova) | Só volta a comunidade do pedido; sem comunidade definida, nenhuma linha | RN99 |
| Administrador da plataforma cadastra dado numa comunidade em que não participa, sem escolher a conta | "Escolha a conta em que vai trabalhar" | RN105 |
| Administrador de uma comunidade tenta desativar a conta de um membro ou trocar a senha | "Você não tem permissão para esta ação" | RN64 |
| Código de convite de outra comunidade | "Código de convite inválido ou expirado" | RN107 |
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
| Objeto extraviado que reaparece | No MVP continua "Extraviado". Se o registro de não devolução foi um engano, o dono exclui o empréstimo e o objeto volta a "Disponível"; se o objeto foi mesmo perdido e reapareceu, o tratamento fica para a v1.1 (seção 2.3) | RN41, RN60 |
| Empréstimo atrasado | Sai de "Vencem em breve", entra em "Atrasados" e aparece no filtro "Atrasado" | RN47, RN48 |
| Vários empréstimos atrasados | Um item por empréstimo em "Atrasados", do mais atrasado para o menos | RN48 |
| Vários empréstimos com prazo próximo | Um item por empréstimo em "Vencem em breve", ordenados pela data limite | RN46 |
| Tela inicial aberta durante a virada do dia | O painel muda quando o dono recarrega a página ou volta à tela inicial | RN44 |
| Empréstimo atrasado registrado como não devolvido | Encerrado; sai de "Atrasados" | RN49 |
| Contato excluído com empréstimos encerrados | Histórico mantido, exibindo "Contato removido" | RN54 |
| Contato excluído com observação, justificativa ou motivo nos empréstimos dele | Os textos são apagados e exibidos como "Texto removido junto com o contato" | RN55 |
| Texto livre de um empréstimo de outro contato cita o nome do contato excluído | Não é alterado: o sistema não procura nomes em textos de outros contatos | RN55 |
| Excluir empréstimo com renovações | As renovações são excluídas junto | RN60 |
| Excluir a devolução mais recente de um objeto | A RN16 passa a usar a devolução anterior a ela; o empréstimo pode ser registrado de novo com a data original | RN16, RN61 |
| Excluir empréstimo atrasado | Sai de "Atrasados" e, se era o único atraso do contato, libera novos empréstimos para ele | RN20, RN61 |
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
| Dono registra a não devolução ou exclui o empréstimo com o aviso pendente | O aviso é descartado | RN90 |
| Dono confirma a devolução informada anexando outra foto | Vale a foto anexada pelo dono | RN91 |

## 10. Requisitos não funcionais

- **Desempenho:** a lista de objetos, a de empréstimos, a tela inicial e o histórico de um objeto abrem em até 2 segundos com até 1.000 objetos e 5.000 empréstimos cadastrados na conta.
- **Usabilidade:** a data limite e os dias faltantes aparecem juntos e na hora, enquanto o dono digita o prazo (RN23). Datas no formato DD/MM/AAAA. O painel fica no topo da tela inicial, sem precisar abrir outra tela.
- **Acessibilidade:** campos com rótulos legíveis por leitor de tela, contraste mínimo WCAG 2.1 AA, e situações (Vigente/Atrasado/Encerrado) e itens do painel indicados por texto, não só por cor ou ícone.
- **Privacidade (LGPD):** os contatos são dados pessoais de terceiros. O sistema guarda apenas o necessário (nome e, se o dono quiser, telefone e e-mail), não compartilha esses dados, exige login para qualquer acesso (RN01) e separa os dados por conta e por comunidade (RN03, RN99). Além do dono, só o administrador da comunidade, na dela, e a plataforma acessam esses dados, para dar suporte (RN72, RN105); o administrador de uma comunidade não vê de quais outras o membro participa (RN98). Quem pegou emprestado vê só os empréstimos do contato ligado à conta dele, com o nome de usuário e o e-mail do dono, e nunca o que o dono cadastrou sobre o contato (RN88); a ligação só acontece por um código gerado pelo dono (RN81, D44), porque o sistema não confirma e-mails. Ao excluir um contato, saem do sistema o cadastro, o vínculo com os empréstimos (RN54) e os textos livres dos empréstimos dele (RN55), porque podem conter informação pessoal ("Bruno perdeu o jogo na mudança"). Antes da exclusão, o sistema informa ao dono o que será apagado.
- **Segurança:** senhas guardadas de forma cifrada; acesso apenas por conexão segura (HTTPS). Isolamento entre comunidades em duas camadas, filtro no código e Row-Level Security no PostgreSQL com `FORCE ROW LEVEL SECURITY`, que vale para o usuário da API, sem superusuário nem BYPASSRLS (RN99).
- **Horário de referência:** todos os cálculos de vencimento, atraso e prazo próximo e o "hoje" das validações de data usam o horário de Brasília (America/Sao_Paulo), independentemente do fuso do computador (RN22, RN24).
- **Calendário de feriados:** os feriados nacionais e as datas dos pontos facultativos, fixos e móveis, são calculados pelo sistema para qualquer ano, sem tabela mantida à mão (RN25). Só a escolha e os ajustes do dono sobre os pontos facultativos (RN57) e as outras datas não úteis que ele cadastra (RN78) são gravados, separados por conta e por comunidade.
- **Testabilidade:** o cálculo de vencimento efetivo, situação, dias faltantes, dias de atraso e prazo próximo depende apenas das datas do empréstimo e de um momento atual recebido como entrada, nunca lido diretamente do relógio do servidor. Os exemplos de vencimento efetivo da seção 7, os casos de borda da seção 9 e os cenários datados das histórias de usuário são os casos de teste de aceite dessas regras e devem ser escritos antes da implementação.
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
| D32 | O dono pode excluir qualquer empréstimo, em aberto ou encerrado, com confirmação; não há função de desfazer devolução | Excluir só empréstimos em aberto; função "desfazer devolução" que reabre o empréstimo | Definição do dono: ele tem controle total do acervo. Um único mecanismo corrige qualquer registro errado; uma devolução indevida é corrigida excluindo o empréstimo e registrando-o de novo com a data original |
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
| D60 | Decisão do Claude, para o dono conferir: o código de convite só vale dentro da comunidade em que a pessoa trabalha; o de outra comunidade dá "Código de convite inválido ou expirado" (RN107) | Procurar o código em todas as comunidades | Procurar em todas exigiria uma consulta fora do RLS, uma exceção ao isolamento. Com o pedido de empréstimo (parte 3), o contato passará a nascer já ligado, e o convite perde importância |
| D61 | Decisão do Claude, para o dono conferir: indicar como administrador, na tela Comunidades, uma conta cuja participação está Suspensa levanta a suspensão (a participação passa a Aprovada com papel Administrador) | Recusar a indicação enquanto a suspensão durar | A plataforma decidiu dar o cargo; manter a suspensão o tornaria inútil |

## 12. Questões em aberto

Nenhuma questão em aberto no momento.
