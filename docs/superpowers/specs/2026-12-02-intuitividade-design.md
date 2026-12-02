# Intuitividade — nomes, primeiros passos, convite e criar conta — desenho e contrato

Data: 02/12/2026. Revisão de usabilidade ("o sistema está intuitivo?"). O dono aprovou tudo e pediu
"Objetos" → "Meus objetos". **Só frontend + espec; nenhuma mudança na API nem nas regras de negócio.**
Endereços (rotas) NÃO mudam.

## 1. Nomes (menu, título da página, `<title>`/links que citem a tela)
| Antes | Depois | Rota |
|---|---|---|
| Objetos | **Meus objetos** | `/objetos` |
| Objetos da comunidade | **Explorar comunidade** | (a rota atual da vitrine) |
| Empréstimos | **Emprestei** | `/emprestimos` |
"Peguei emprestado" continua. O título (h1) da página acompanha o nome do menu. Textos de mensagens das RNs não mudam.

## 2. Primeiros passos no Início
Quando a conta (na comunidade/uso pessoal atual) ainda não tem objetos **ou** nunca teve empréstimo, o Início mostra
um cartão "Primeiros passos" com 3 etapas numeradas, cada uma marcada como feita (✓) quando cumprida:
1. "Cadastre um objeto" → link `/objetos` (feito: há ≥1 objeto);
2. "Registre um empréstimo" → abre o Novo empréstimo / `/emprestimos` (feito: há ≥1 empréstimo, qualquer situação);
3. "Convide quem pegou emprestado" → `/contatos` (feito: há ≥1 contato com conta ligada; se a API não expõe isso de forma barata, use "há ≥1 contato").
Some quando as três estiverem feitas. Botão "Ocultar" (localStorage com try/catch). Só para quem tem permissão
de consultar empréstimos/objetos (convidado não vê). Use só endpoints existentes, com o menor número de requisições.

## 3. Convite a partir do empréstimo
No detalhe do empréstimo (aberto ou não), se o contato **não tem conta ligada** e quem vê pode gerar convite
(mesma permissão usada em Contatos), mostrar um aviso discreto: "Quer que <contato> acompanhe este empréstimo pelo
Empresta Aí? **Gerar código de convite**" — abre o mesmo modal de convite de Contatos (`telas/contatos/ModalConvite.tsx`,
reutilizar, não duplicar). Se o contato já tem conta ligada: "<contato> acompanha este empréstimo pelo Empresta Aí."

## 4. Criar conta
O modo **"Quero controlar meus empréstimos" (pessoal)** vem marcado por padrão e em destaque (primeiro). "Recebi um
código de convite" e "Quero entrar numa comunidade" ficam como opções secundárias logo abaixo (mesmo componente,
visual mais discreto). Comportamento de cada modo inalterado.

## 5. Ajuda nas janelas de encerramento
Uma frase curta (classe `.ajuda-modal`) no topo de cada janela:
- Registrar devolução: "Use quando o objeto voltou para você."
- Registrar não devolução: "Use quando o objeto não vai voltar (perdido, quebrado, não devolvido). O empréstimo fica encerrado no histórico."
- Cancelar empréstimo: "Use quando o empréstimo foi registrado por engano ou não aconteceu. Ele continua no histórico do objeto, marcado como cancelado."
- Renovar: "Use para combinar uma nova data limite com o contato."

## Divisão
- **A (nomes + criar conta):** `componentes/Casca.tsx`(+test), `telas/objetos/Objetos.tsx`, `telas/comunidade/ObjetosComunidade.tsx`,
  `telas/emprestimos/Emprestimos.tsx`, `telas/CriarConta.tsx`(+test), `Rotas.tsx` e os **testes** que dependem dos nomes
  (exceto Inicio.test, Emprestimo.test, LinhaDoTempo.test).
- **B (primeiros passos + convite + ajuda):** `telas/Inicio.tsx`(+test), `estilos/inicio.css`, `telas/emprestimos/Emprestimo.tsx`,
  `telas/emprestimos/ModaisAcoes.tsx`, `telas/emprestimos/Emprestimo.test.tsx`, `estilos/emprestimos.css`; só leitura de `ModalConvite`.
- **C (docs):** `backend/espec.md` + cópia idêntica `frontend/docs/espec.md` (nomes das telas, nova decisão D71 com este conteúdo),
  `frontend/CLAUDE.md` se citar nomes do menu.
