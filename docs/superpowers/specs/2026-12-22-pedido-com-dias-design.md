# Pedido "Quero pegar" com dias e recado — desenho

Data: 22/12/2026. Pedido do dono, decidido na conversa.

## Por quê

O "Quero pegar" da vitrine só registra o interesse (RN112): o dono recebe "ana quer pegar Catan." sem saber por quanto tempo. O dono quer que quem pede diga por quantos dias quer usar, com um recado opcional.

## Decisões

- **Dias** (inteiro de 1 a 365), **obrigatório** em todo pedido novo. Escolhido em vez de um período com datas: datas viram reserva, que é v2.0 (D29) e o sistema não garante.
- **Recado** opcional, até 200 caracteres (vazio ou só espaços = sem recado; gravado sem espaços nas pontas).
- Nada mais muda: o pedido continua sem reservar nem criar empréstimo (RN117); aprovar, recusar e cancelar seguem iguais. Pedidos antigos ficam com dias e recado nulos.
- Fora agora: botão "Registrar empréstimo" a partir do pedido aprovado (quem pediu não é contato do dono).

## Regras (vão para a espec)

- RN112 revista: ao pedir, informa "Por quantos dias você quer usar?" (obrigatório, 1 a 365) e um recado opcional (até 200).
- Mensagens 422 (juntas, nesta ordem): "Informe por quantos dias quer usar" (ausente, nulo ou vazio); "O prazo deve ser de 1 a 365 dias" (não inteiro, menor que 1 ou maior que 365); "O recado deve ter até 200 caracteres".
- RN116 revista: o dono vê os dias e o recado nos pedidos recebidos; quem pediu vê os dois em "Meus pedidos".
- RN134 revista (aviso ao dono): "<quem pediu> quer pegar <objeto> por <N dias>." (1 dia / N dias), depois, se houver recado, a linha `Recado: "<recado>"`, e "Veja: <link>".
- HU32 ganha cenários; D83 registra a escolha (dias e não datas; recado opcional).

## Contrato da API

### Banco (`db/schema.sql`, idempotente)

`ALTER TABLE pedido_emprestimo ADD COLUMN IF NOT EXISTS dias integer` (CHECK nulo ou 1–365) e `recado text` (CHECK nulo ou até 200 caracteres).

### `POST /comunidade/objetos/{id}/pedidos`

Corpo JSON `{dias, recado?}`. `dias` aceita inteiro ou texto com inteiro ("7"); "7.5", "abc", 0, 366 → "O prazo deve ser de 1 a 365 dias". Sem corpo → "Informe por quantos dias quer usar".
Ordem das conferências: 403 (plataforma sem participação) e 404 (objeto fora da vitrine) primeiro; depois os 422 do formulário juntos, seguidos dos 422 da RN114 ("Você não pode pedir o seu próprio objeto", "Objeto extraviado não pode ser pedido") na mesma lista; só sem 422, o 409 "Você já tem um pedido em aberto para este objeto". Com erro, nada é salvo nem avisado.
Resposta 201: o pedido como hoje, mais `dias` e `recado`.

### Leituras

Todo pedido devolvido (`POST` acima, `GET /pedidos/meus`, `GET /pedidos/recebidos`, `POST /pedidos/{id}/cancelamento`, `/aprovacao`, `/recusa`) ganha `dias: number | null` e `recado: string | null`.

### WhatsApp

`avisos.pedido_criado`: texto da RN134 revista. `pedido_respondido` não muda.

## Frontend

- `comunidade/ObjetosComunidade`: "Quero pegar" abre uma janela (`ModalFormulario`) "Quero pegar — <objeto>", com a frase de ajuda "O pedido mostra seu interesse: o dono decide se aprova e combina a entrega com você.", o campo "Por quantos dias você quer usar?" (número, 1 a 365) e "Recado para o dono (opcional)" (até 200, com contador), botões "Voltar" e "Enviar pedido". Erros da API na janela. Depois de enviar, o cartão fica como hoje ("Pedido enviado"/"Cancelar pedido") e "Meus pedidos" é recarregado.
- "Meus pedidos": mostra "por N dias" e o recado (quando houver).
- `PedidosRecebidos` (Início e detalhe do objeto): "<usuário> quer pegar por N dias" e o recado entre aspas (quando houver). Pedidos antigos sem dias: como hoje.
- Tipos em `comunidade/tipos.ts`.

## Divisão

- Backend (subagente): banco, rota, validação, leituras, aviso, testes.
- Frontend (subagente): janela, listas, tipos, testes.
- Espec e CLAUDE.md: Claude principal.
