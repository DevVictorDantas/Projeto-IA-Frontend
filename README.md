# Empresta Aí — Frontend

Sistema web para controlar os objetos que você empresta (CDs, video games, livros etc.): acervo, contatos, empréstimos, renovações, devoluções e atrasos.

Este repositório tem a **interface web** (React + Vite + TypeScript). A API está em outro repositório: [Projeto-IA-Backend](https://github.com/DevVictorDantas/Projeto-IA-Backend).

## Conteúdo

- `src/` — aplicação React.
- `docs/espec.md` — especificação do MVP (cópia; a versão principal fica no repositório do backend).
- `docs/prototipo.html` — protótipo funcional em HTML único, base do visual (abre direto no navegador).

## Como rodar

Requisitos: Node 24 e a API do backend no ar em `http://localhost:8000` (veja o README do Projeto-IA-Backend).

```bash
npm install
npm run dev        # http://localhost:5173
```

Se a API estiver em outro endereço, crie um `.env.local` a partir do `.env.example` e ajuste o `VITE_API_URL`.

Outros comandos:

```bash
npm test           # testes (Vitest + Testing Library)
npm run build      # checa os tipos e gera dist/
npm run lint       # oxlint
```

## Publicação na Vercel

A API fica no Render e o banco no Neon (passo a passo no README do Projeto-IA-Backend). Publique a API primeiro, para ter o endereço dela.

1. Na [Vercel](https://vercel.com): **Add New > Project** e importe o repositório Projeto-IA-Frontend. O `vercel.json` já define o build (`npm ci` e `npm run build`, saída em `dist/`) e a regra que devolve o `index.html` para qualquer endereço. Sem essa regra, recarregar `/emprestimos` daria erro 404. A versão do Node (24.x) vem do `package.json`.
2. Em **Environment Variables**, crie `VITE_API_URL` com o endereço da API no Render, sem barra no fim (ex.: `https://empresta-ai-api.onrender.com`), para **Production**.
3. Clique em **Deploy**. Depois, coloque o endereço que a Vercel deu (ex.: `https://empresta-ai.vercel.app`) na variável `FRONTEND_ORIGENS` da API no Render.

O `VITE_API_URL` entra no código durante o build. Se ele mudar, faça **Redeploy** na Vercel.

As prévias da Vercel (endereços de cada branch ou commit) só conseguem falar com a API se o endereço delas também estiver no `FRONTEND_ORIGENS`.

