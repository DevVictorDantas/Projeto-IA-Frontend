# Frontend — etapa 1: base (cliente da API, login e casca)

## Intenção

Começar o frontend real do Empresta Aí em React + Vite + TypeScript, com o visual do protótipo (`docs/prototipo.html`) e as regras da espec (`docs/espec.md`), consumindo a API do Projeto-IA-Backend. O trabalho vai por etapas, conferidas pelo dono uma a uma; esta é a primeira.

## Objetivos desta etapa

- Cliente HTTP único para a API: token no cabeçalho, troca do token a cada resposta (`X-Token`, `X-Token-Expira-Em`), saída automática quando a sessão expira (RN76) e erros da API com as mensagens da espec.
- Tela de entrar (HU01, RN74–RN76) igual à do protótipo, sem a opção de criar conta (RN64) e sem a caixa de conta de demonstração.
- Casca do sistema: menu lateral (ampliado/compactado, preferência guardada no navegador), e-mail da conta, botão Sair (`POST /auth/sair`), rotas de todas as telas do MVP com conteúdo provisório ("em construção"), itens Contas e Permissões só para o Administrador.
- CSS do protótipo levado para o projeto, sem a barra de data simulada.

## Fora desta etapa

- Conteúdo das telas (painel, objetos, contatos, empréstimos, configurações, contas, permissões) e a escolha de conta do administrador: próximas etapas, uma por vez.

## Abordagens

1. **CSS do protótipo num arquivo global, componentes com os mesmos nomes de classe** — escolhida pelo dono. Fica idêntico ao protótipo, é fácil comparar e não traz dependência.
2. Tailwind — reescreveria todo o visual em utilitários, com risco de se afastar do protótipo.
3. CSS Modules por componente — isola estilos, mas parte um visual pequeno e coeso.

## Como fica

- `src/estilos/global.css`: variáveis, botões, tabelas, etiquetas, formulários, modal, login, casca (do protótipo). Fonte Roboto pelo Google Fonts no `index.html`. Sem JSX com `style=`.
- `src/api/cliente.ts`: `api(caminho, opcoes)` com `fetch`, base em `VITE_API_URL`; guarda token e validade no `sessionStorage`; lança `ErroApi` com `status`, `detail` e a lista de mensagens (`erros` ou `[detail]`). 401 ou validade vencida → encerra a sessão local e avisa a aplicação.
- `src/sessao/`: contexto React com a conta logada, `entrar`, `sair` e a mensagem que a tela de entrar deve mostrar ("Sua sessão expirou. Entre novamente" etc.); um temporizador volta para a tela de entrar quando `X-Token-Expira-Em` passa.
- `src/componentes/`: `Icone` (os SVG do protótipo), `Marca`, `Casca` (menu lateral + área).
- `src/telas/`: `Entrar.tsx` e `EmConstrucao.tsx`; rotas com React Router (`/entrar`, `/`, `/objetos`, `/objetos/:id`, `/contatos`, `/emprestimos`, `/emprestimos/:id`, `/configuracoes`, `/contas`, `/permissoes`). Rota protegida manda para `/entrar` sem sessão; Contas e Permissões exigem Administrador.
- Testes (Vitest + Testing Library, `fetch` simulado): cliente da API (token, renovação, 401, erros), tela de entrar (sucesso, senha errada, conta desativada, campos vazios), casca (menu do Administrador × Dono, sair).

## Decisões do construtor (podem ser revistas)

- Token no `sessionStorage` (some ao fechar a aba; a sessão já é curta).
- LACUNA: a espec não define mensagem para login ou senha vazios; usar "Informe o e-mail ou nome de usuário" e "Informe a senha", no padrão "Informe…" da espec, sem chamar a API.
- Rótulo do campo de login: "E-mail ou nome de usuário" (RN75).
