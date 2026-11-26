# Frontend etapa 1 (base) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** cliente da API, sessão, tela de entrar e casca com menu lateral (itens do administrador) no frontend do Empresta Aí.

**Architecture:** CSS global portado do protótipo; React Router com rotas protegidas; contexto de sessão sobre um cliente `fetch` que renova o token a cada resposta.

**Tech Stack:** React 19, React Router 7, TypeScript, Vite 8, Vitest 5 + Testing Library (jsdom).

**Spec:** `docs/superpowers/specs/2026-11-26-frontend-base-design.md`

## Global Constraints

- Textos em pt-BR; mensagens da API exibidas exatamente como vierem.
- Mensagens fixas: "Sua sessão expirou. Entre novamente"; "Informe o e-mail ou nome de usuário"; "Informe a senha" (LACUNA).
- Sem `style=` inline; visual só por classes do CSS do protótipo.
- Commits e push são do dono: nenhum passo de commit é executado.

## Review Focus

- API fora do ar (fetch rejeita): a tela de entrar mostra uma mensagem em vez de quebrar → teste em Task 3.
- Token salvo mas já vencido ao recarregar a página: vai para `/entrar` com "Sua sessão expirou. Entre novamente" → teste em Task 2.
- Dono digitando `/contas` na barra de endereço: não vê a tela → teste em Task 4.
- Resposta de erro com `erros` (lista) vs. só `detail` vs. 422 "Dados inválidos": `ErroApi.mensagens` cobre os três → teste em Task 1.
- Resposta 204 (sair) sem corpo: o cliente não tenta ler JSON → teste em Task 1.

---

### Task 1: cliente da API

**Files:** Create `src/api/cliente.ts`, `src/api/cliente.test.ts`

**Interfaces — Produces:**
- `class ErroApi extends Error { status: number; mensagens: string[] }` (`message` = primeira mensagem)
- `api<T>(caminho: string, opcoes?: { metodo?: string; corpo?: unknown }): Promise<T>`
- `guardarSessao(token: string, expiraEm: string): void`, `lerSessao(): { token: string; expiraEm: string } | null`, `limparSessao(): void` (chave `emprestaAi.sessao` no `sessionStorage`)
- `aoExpirar(fn: (mensagem: string) => void): () => void` — chamado em 401 (com `detail`) ou quando o pedido parte com sessão vencida.

- [ ] Testes: envia `Authorization: Bearer`; troca token por `X-Token`/`X-Token-Expira-Em`; 401 limpa sessão e chama `aoExpirar` com o `detail`; 409 com `erros` → `mensagens` igual à lista; 204 devolve `undefined`; 422 `campos` → `["Dados inválidos"]`.
- [ ] Implementar; base em `import.meta.env.VITE_API_URL ?? 'http://localhost:8000'`.
- [ ] `npm test` passa.

### Task 2: sessão

**Files:** Create `src/sessao/Sessao.tsx`, `src/sessao/Sessao.test.tsx`

**Interfaces — Produces:** `SessaoProvider`, `useSessao(): { conta: Conta | null; aviso: string | null; entrar(login, senha): Promise<void>; sair(): Promise<void> }`, `type Conta = { id: string; email: string; username: string; perfil: 'Administrador' | 'Dono' }`. Conta salva junto da sessão (`emprestaAi.conta`). Temporizador até `expiraEm` → limpa e define aviso "Sua sessão expirou. Entre novamente".

- [ ] Testes: sessão vencida no storage ao montar → `conta` null e aviso de expiração; `sair` chama `POST /auth/sair` e limpa.
- [ ] Implementar e passar.

### Task 3: tela de entrar + estilos

**Files:** Create `src/estilos/global.css` (CSS do protótipo sem `#barra-simulacao`; `.casca`/`.auth-tela` com `100vh`), `src/componentes/Icone.tsx`, `src/componentes/Marca.tsx`, `src/telas/Entrar.tsx`, `src/telas/Entrar.test.tsx`. Modify `index.html` (Roboto, `lang="pt-BR"`, título "Empresta Aí"), `src/main.tsx`. Delete `src/App.css`, `src/index.css`, `src/assets/*`.

- [ ] Testes: campos vazios → as duas mensagens LACUNA sem chamar fetch; 401 → "Usuário ou senha incorretos"; 403 → "Conta desativada. Fale com o administrador do sistema"; fetch rejeitado → "Não foi possível falar com o servidor. Tente novamente"; não existe "Criar conta".
- [ ] Implementar e passar.

### Task 4: casca, rotas e menu do administrador

**Files:** Create `src/componentes/Casca.tsx`, `src/telas/EmConstrucao.tsx`, `src/App.tsx` (reescrito), `src/App.test.tsx` (reescrito).

- Menu: Início, Objetos, Contatos, Empréstimos, Configurações; e, só para Administrador, Contas e Permissões. Compactar/ampliar com `localStorage` `emprestaAi.menuCompacto`. `NavLink` com `aria-current`.
- Rotas: `/entrar`, `/`, `/objetos`, `/objetos/:id`, `/contatos`, `/emprestimos`, `/emprestimos/:id`, `/configuracoes`, `/contas`, `/permissoes`; sem sessão → `/entrar`; Dono em `/contas` ou `/permissoes` → `/`.

- [ ] Testes: Dono não vê Contas/Permissões; Administrador vê; Dono em `/contas` cai no início; Sair volta à tela de entrar.
- [ ] Implementar; `npm test`, `npm run build`, `npm run lint` passam.

### Task 5: teste manual

- [ ] Subir API com `DB_NAME=empresta_ai_teste` (banco descartável), criar um Dono de teste pela API, subir `npm run dev`, abrir o navegador. Depois do teste, derrubar os servidores e apagar o banco.
