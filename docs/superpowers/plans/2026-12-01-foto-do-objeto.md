# Foto do objeto e cartões de empréstimos em aberto — plano de implementação

> **Para agentes:** SUB-SKILL OBRIGATÓRIA: superpowers:executing-plans (execução nativa, como nas etapas anteriores). Passos com checkbox (`- [ ]`).

**Objetivo:** o dono cadastra uma foto opcional do objeto. A tela inicial mostra os empréstimos em aberto como cartões com essa foto, inclusive em telas pequenas.

**Arquitetura:** a API (FastAPI) recebe a foto por multipart, trata com Pillow (valida, rotaciona pelo EXIF, reduz a 1024 px, converte para WebP sem metadados) e grava em `objeto_foto` (bytea) no PostgreSQL. Ela serve a foto por `GET /objetos/{id}/foto`, com login e o mesmo controle de conta do objeto. O frontend busca a foto como Blob, com o token, e mostra por um object URL, com cache por `id + foto_atualizada_em`.

**Stack:** Python 3.14, FastAPI, psycopg2, Pillow, python-multipart, pytest; React 19, TypeScript, Vitest e Testing Library.

**Espec / design:** `frontend/docs/superpowers/specs/2026-12-01-foto-do-objeto-design.md` (aprovado em 2026-12-01).

## Restrições globais

- Mensagens: "A foto deve ser uma imagem JPEG, PNG ou WebP" e "A foto deve ter até 5 MB" (422, formato `{"detail", "erros"}`).
- Limites: entrada até 5 MB (5 × 1024 × 1024 bytes); saída WebP com qualidade 80 e no máximo 1024 px no lado maior; nenhum metadado na saída.
- Permissões: enviar e remover = `objetos.editar`; ver = `objetos.consultar`. Objeto de outra conta ou sem foto: 404.
- O `schema.sql` continua idempotente (`CREATE TABLE IF NOT EXISTS`).
- Tudo responsivo: os cartões ficam em grade no desktop e em 1 coluna até 760 px; a janela de objeto e o detalhe funcionam em 360 px sem rolagem horizontal.
- Sem `style=` no JSX; CSS em `estilos/`.
- Não commitar.

## Foco de revisão

1. **Foto com rotação no EXIF** (celular em retrato): deve aparecer em pé, e não deitada.
2. **Arquivo renomeado** (ex.: um `.txt` chamado `foto.jpg`): deve ser recusado pela mensagem de formato. O tipo informado pelo navegador não vale como prova.
3. **PNG transparente:** é convertido sem erro, mantendo a transparência em WebP.
4. **Foto de outra conta** pelo id: 404, inclusive para quem tem só `consultar`.
5. **Objeto excluído:** a foto sai junto (CASCADE), assim como os empréstimos e o histórico do objeto (RN56).

---

### Tarefa 1: tratamento da imagem (backend, puro)

**Arquivos:** criar `backend/app/nucleo/imagens.py` e `backend/tests/test_imagens.py`; alterar `backend/requirements.txt` (`Pillow`, `python-multipart`, nas versões atuais).

**Produz:** `tratar_foto(dados: bytes) -> FotoTratada` (dataclass `conteudo: bytes, largura: int, altura: int`), que lança `ErroRegra([MSG])` com 422. Constantes `MSG_FORMATO_FOTO`, `MSG_TAMANHO_FOTO`, `TAMANHO_MAXIMO_FOTO = 5 * 1024 * 1024`, `LADO_MAXIMO_FOTO = 1024`.

- [ ] Testes (com imagens geradas pela Pillow no próprio teste):
  - `test_jpeg_grande_vira_webp_de_no_maximo_1024` (3000×2000 → 1024×683, formato WEBP);
  - `test_rotacao_do_exif_e_aplicada` (JPEG 200×100 com Orientation=6 → 100×200);
  - `test_gps_e_metadados_sao_removidos` (JPEG com EXIF GPS → saída sem `exif` e sem `GPSInfo`);
  - `test_png_transparente_mantem_alfa`;
  - `test_texto_com_extensao_de_imagem_e_recusado` ("A foto deve ser uma imagem JPEG, PNG ou WebP");
  - `test_gif_e_recusado`;
  - `test_mais_de_5_mb_e_recusado` (bytes > limite → "A foto deve ter até 5 MB", sem abrir a imagem);
  - `test_bomba_de_descompressao_e_recusada` (limite de pixels, ex.: 40 milhões → mensagem de formato).
- [ ] Rodar e ver falhar; implementar. Usar `Image.open` + `verify()` e depois reabrir; `ImageOps.exif_transpose`; `thumbnail((1024, 1024))`; salvar WEBP com `quality=80` e sem `exif`; definir `Image.MAX_IMAGE_PIXELS` e tratar `DecompressionBombError`/`DecompressionBombWarning` como formato inválido.
- [ ] `python -m pytest tests/test_imagens.py` passando.

### Tarefa 2: tabela, rotas e `foto_atualizada_em` (backend)

**Arquivos:** `backend/db/schema.sql`, `backend/app/rotas/objetos.py`, `backend/app/servicos.py` (`SQL_OBJETOS_COM_STATUS`, `objeto_com_status`), `backend/app/rotas/emprestimos.py` (`SQL_EMPRESTIMOS`, `_item`); testes em `backend/tests/test_fotos.py`.

**Produz:**
- tabela `objeto_foto (objeto_id uuid PK REFERENCES objeto ON DELETE CASCADE, conteudo bytea NOT NULL, largura int, altura int, atualizada_em timestamptz NOT NULL DEFAULT now())`;
- `PUT /objetos/{id}/foto` (multipart `foto`) → o objeto com status;
- `DELETE /objetos/{id}/foto` → 204;
- `GET /objetos/{id}/foto` → `Response(media_type="image/webp", headers={"Cache-Control": "private, no-store"})`;
- objeto e `item.objeto` ganham `foto_atualizada_em: str | None` (ISO).

- [ ] Testes:
  - envio pela API mostra `foto_atualizada_em` no objeto, na lista de objetos e no `objeto` do empréstimo;
  - o GET devolve WebP;
  - trocar a foto muda `foto_atualizada_em`;
  - remover → GET 404;
  - outra conta → 404 nas três rotas;
  - admin com `?conta=`;
  - `editar` desmarcado → 403 no envio, e o GET continua liberado com `consultar`;
  - excluir o objeto apaga a foto;
  - arquivo inválido → 422 com a mensagem;
  - envio sem o campo `foto` → 422 "Dados inválidos".
- [ ] Implementar. Ler o upload com limite: ler `TAMANHO_MAXIMO_FOTO + 1` bytes antes de recusar. Gravar com `INSERT ... ON CONFLICT (objeto_id) DO UPDATE`. Juntar `LEFT JOIN objeto_foto` nas duas consultas base.
- [ ] Rodar a suíte inteira. O `test_rotas_protegidas` precisa continuar passando, já que as rotas novas exigem login.

### Tarefa 3: espec e contratos

**Arquivos:** `backend/espec.md`, cópia em `frontend/docs/espec.md`, `backend/CLAUDE.md`, `frontend/CLAUDE.md`, `backend/README.md` (se citar a v1.1).

- [ ] **Espec:**
  - RN79 (foto opcional do objeto, cadastrada pelo dono, para mostrar o estado; formatos, limite, mensagens, metadados removidos, uma por objeto, trocar e remover);
  - RN80 (Início: cartões dos empréstimos em aberto, com foto, objeto, contato, `texto_lista` e situação, ordem por data limite, clique abre o detalhe, "Nenhum empréstimo em aberto");
  - HU02/HU04 com o campo e os cenários; HU13 com a seção;
  - seção 8 com a tabela "Foto do objeto"; roadmap v1.1 sem a imagem;
  - D28 revista e D43 nova; cabeçalho com RN01–RN80 e D01–D43.
- [ ] **CLAUDE.md:** rotas novas e `foto_atualizada_em` no contrato do frontend; `nucleo/imagens.py` e as dependências no backend.

### Tarefa 4: cliente da API e `FotoObjeto` (frontend)

**Arquivos:** `frontend/src/api/cliente.ts`, `frontend/src/componentes/FotoObjeto.tsx`, `frontend/src/componentes/FotoObjeto.test.tsx`, `frontend/src/api/cliente.test.ts`.

**Produz:**
- `api()` aceita `corpo: FormData` (sem `Content-Type`, para o navegador definir o boundary);
- `buscarImagem(caminho): Promise<Blob | null>` (404 → `null`; renova o token como `api`);
- `<FotoObjeto objeto={{id, nome, categoria?, foto_atualizada_em}} classe? />`: sem foto, mostra o quadro com o ícone da categoria; com foto, `<img alt="Foto de {nome}">` via object URL; cache em memória por `id|versão`; revoga as URLs quando a versão muda.

- [ ] Testes:
  - o FormData vai sem `Content-Type` JSON;
  - `buscarImagem` devolve Blob, e `null` no 404;
  - `FotoObjeto` sem foto não faz pedido e mostra o quadro;
  - com foto, faz um pedido e mostra o `img` com alt;
  - mesma versão em dois lugares → um pedido só.
- [ ] Implementar. O cache de imagens fica num módulo (`util/fotos.ts`), para o lint `only-export-components` não reclamar.

### Tarefa 5: janela de objeto e detalhe (frontend)

**Arquivos:** `frontend/src/telas/objetos/ModalObjeto.tsx`, `frontend/src/telas/objetos/Objeto.tsx`, `frontend/src/telas/objetos/comum.ts` (tipo), `frontend/src/estilos/objetos.css`; testes `ModalObjeto`/`Objetos.test.tsx` e `Objeto.test.tsx`.

- [ ] Testes:
  - novo objeto com foto → `POST /objetos` e depois `PUT /objetos/{id}/foto` com FormData (campo `foto`);
  - a prévia aparece ao escolher o arquivo;
  - editar objeto com foto mostra "Remover foto" e, ao salvar, envia `DELETE`;
  - erro 422 da foto aparece na janela, e o objeto já salvo recarrega na lista;
  - o detalhe mostra a foto com o alt.
- [ ] Implementar:
  - campo `<input type="file" accept="image/jpeg,image/png,image/webp">` com rótulo "Foto (opcional)" e dica "JPEG, PNG ou WebP, até 5 MB. Mostra o estado do objeto.";
  - a prévia usa um object URL local;
  - no detalhe, a foto aparece ao lado dos dados (desktop) ou acima deles (até 760 px).

### Tarefa 6: cartões no Início (frontend)

**Arquivos:** `frontend/src/telas/Inicio.tsx`, `frontend/src/telas/Inicio.test.tsx`, `frontend/src/estilos/global.css` (ou `estilos/inicio.css`), tipos em `telas/emprestimos/tipos.ts` e `exemplos.ts` (`objeto.foto_atualizada_em`, `objeto.categoria`).

- [ ] Testes:
  - a seção "Empréstimos em aberto" pede `GET /emprestimos?situacao=Vigente&situacao=Atrasado`;
  - mostra um cartão por empréstimo, com objeto, "com {contato}", `texto_lista` e situação em texto;
  - o cartão é um link para `/emprestimos/{id}`;
  - sem itens, mostra "Nenhum empréstimo em aberto";
  - o admin pede com `?conta=`.
- [ ] Implementar. Os cartões ficam numa `ul` em grade: `repeat(auto-fill, minmax(220px, 1fr))` no desktop e 1 coluna até 760 px. A foto tem proporção 4:3 com `object-fit: cover`. A situação usa a `TagSituacao` existente.
- [ ] O backend precisa mandar `categoria` em `item.objeto`, para o quadro sem foto; acrescentar isso na tarefa 2, se faltar.

### Tarefa 7: verificação e teste manual

- [ ] Backend: `python -m pytest`. Frontend: `npm test`, `npm run build` e `npm run lint`.
- [ ] Fotos das telas em 360 px e 1280 px (Chrome do Windows sem janela), conferindo que não há rolagem horizontal.
- [ ] Subir o ambiente manual (`empresta_ai_manual`, criado antes), cadastrar os dados de exemplo, incluindo fotos geradas, e abrir `/entrar`.
