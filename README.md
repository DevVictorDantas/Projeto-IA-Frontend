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
