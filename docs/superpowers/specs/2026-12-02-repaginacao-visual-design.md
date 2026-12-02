# Repaginação visual (opção B) — desenho e contrato

Data: 02/12/2026. Avaliadores acharam as telas "simples demais". Pedido do dono: mais "perfumaria",
mantendo a proposta. Escolhida a opção B: acabamento em todas as telas + algumas telas redesenhadas.
**Só frontend; nenhuma mudança na API nem nas regras.** Cópia de segurança do estado anterior:
`/home/victordantas/Projeto-IA/.backups/frontend-antes-visual-2026-12-02.tar.gz` (se o dono não gostar, volta-se a ela).

## Regras para todos

- Identidade do protótipo mantida (azul, Roboto, cantos arredondados, tokens de `global.css`). O protótipo
  `docs/prototipo.html` fica como registro da 1ª versão (não é atualizado).
- Textos/mensagens da espec (RNs) **não mudam** — só o que os envolve. Funcionalidade e rótulos acessíveis idem.
- Responsivo: desktop-first, funcionando em 360px sem rolagem horizontal. `prefers-reduced-motion` respeitado.
- Sem setState síncrono em `useEffect` (regra do lint). Testes existentes devem continuar passando; ajuste
  testes só quando a mudança de estrutura exigir (nunca para esconder regressão) e acrescente testes para o que for novo
  (ex.: alternar grade/lista, linha do tempo).
- Sem novas dependências npm. Sem gráficos que exijam dados que a API não entrega.

## Peças compartilhadas (já prontas — `src/componentes/Visual.tsx`, estilos em `src/estilos/visual.css`)

- `CabecalhoPagina({icone, titulo, subtitulo?, children?})` — substitui `<div className="cabeca"><h1>…`; `children` = botões à direita.
  Renderiza `div.cabeca.cabeca-pagina` com o `<h1>` (os testes que buscam o heading continuam valendo).
- `Avatar({nome, tamanho?: 'p'|'m'|'g'})`, `Pessoa({nome, detalhe?})` — iniciais coloridas (decorativo, aria-hidden).
- `EstadoVazio({icone, mensagem, dica?, children?})` — a mensagem fica num `<p className="vazio">` com o texto exato.
- `Esqueleto({linhas?, tipo?: 'linhas'|'cartoes'})` — mantém "Carregando…" (sr-only) para leitores de tela e testes.
- `Indicador({icone, rotulo, valor, tom?, para?})` dentro de `<div className="indicadores">`.
- Ícones novos em `Icone.tsx`: `alerta`, `mao`, `grade`, `lista`, `check`, `comunidade` (pode acrescentar outros SÓ no fim do mapa, sem mexer nos existentes).
- Já global: conteúdo centralizado até 1440px, entrada suave das telas, cartões que sobem no hover.
  Classe para cartões clicáveis de objeto: `.cartao-objeto`.

## Divisão (arquivos sem sobreposição)

1. **Início e Peguei emprestado** — `telas/Inicio.tsx`, `estilos/inicio.css`, `telas/pegueiEmprestado/*`, `estilos/peguei-emprestado.css`.
   Início: faixa de indicadores (Emprestados agora, Atrasados, Vencem em breve, Pedidos pendentes quando houver — só com
   dados já buscados/da API existente), "Vencem em breve" e "Atrasados" lado a lado, cartões em aberto mais ricos.
2. **Objetos** — `telas/objetos/*`, `estilos/objetos.css`, `telas/comunidade/*`, `estilos/comunidade.css`.
   Lista de objetos em grade de cartões com foto + botão alternar Grade/Lista (lembrar a escolha em localStorage com try/catch);
   detalhe do objeto em duas colunas (foto+dados | histórico); vitrine e pedidos com o mesmo acabamento.
3. **Empréstimos** — `telas/emprestimos/*`, `estilos/emprestimos.css`.
   Lista com miniatura do objeto e avatar do contato; detalhe em duas colunas com **linha do tempo**
   (Emprestado → Data limite → Devolvido/Cancelado) e barra de dias (restantes ou de atraso).
4. **Demais telas e casca** — `componentes/Casca.tsx`, `estilos/global.css`, `telas/contatos/*`, `estilos/contatos.css`,
   `telas/admin/*`, `telas/Configuracoes.tsx`, `telas/configuracoes/*`, `telas/MinhasComunidades.tsx`, `telas/Entrar.tsx`,
   `telas/CriarConta.tsx`, `telas/LadoMarca.tsx`, `componentes/Modal.tsx`.
   Menu lateral mais caprichado (cartão da conta com avatar no rodapé do menu, indicador do item ativo), tabelas com
   avatar, cabeçalhos, estados vazios, telas de entrar/criar conta com mais acabamento, modais polidos.
