# Foto do objeto e cartões de empréstimos em aberto — design curto

Data: 2026-12-01. Antecipa para o MVP um item que a espec deixava para a v1.1 (seção 2.3, D28).

## Intenção

O dono cadastra uma foto do objeto para mostrar o estado de conservação dele. A tela inicial continua com o painel (Vencem em breve e Atrasados) e ganha uma seção com os empréstimos em aberto em forma de cartão, cada um com a foto do objeto.

## Decisões do dono

- A foto é **opcional**, cadastrada pelo dono no cadastro e na edição do objeto. Ele pode trocar ou remover.
- **Uma foto por objeto** agora. Fotos de outros momentos (ex.: devolução) talvez venham depois, mas não agora. Por isso a foto fica numa tabela própria (`objeto_foto`), e não numa coluna do objeto.
- O painel continua. Abaixo dele entra a seção **"Empréstimos em aberto"**: um cartão por empréstimo vigente ou atrasado, com a foto, o objeto, o contato, a data limite com o prazo e a situação. Clicar abre o detalhe do empréstimo.
- **Armazenamento (abordagem A):** fotos no PostgreSQL, tratadas pela API.

## Abordagens consideradas

| | Como | Por que sim / não |
|---|---|---|
| **A (escolhida)** | API valida, reduz, converte para WebP, tira os metadados (inclusive GPS) e grava no PostgreSQL. A foto é servida pela API, com login | Mantém a separação por conta (RN03); o deploy (Render + Neon) não muda; sem conta nova |
| B | Serviço de imagens (Cloudinary) | Conta e chaves a mais; endereços públicos fora do controle de login |
| C | Base64 dentro do JSON do objeto | Listas pesadas; descartada |

## Backend

- **Tabela `objeto_foto`:** `objeto_id` (PK, FK para objeto com ON DELETE CASCADE), `conteudo bytea`, `largura`, `altura`, `atualizada_em`. A separação por conta vem do objeto.
- **Rotas:**
  - `PUT /objetos/{id}/foto`: multipart, campo `foto`. Permissão `objetos.editar`. Responde com o objeto.
  - `DELETE /objetos/{id}/foto`: permissão `objetos.editar`. Responde 204.
  - `GET /objetos/{id}/foto`: permissão `objetos.consultar`. Responde os bytes em `image/webp`, com `Cache-Control: private, no-store` (o navegador não guarda; o cache fica na memória do frontend, por versão).
  - Objeto de outra conta, ou sem foto: 404.
- **Respostas:** objeto (lista e detalhe) e `objeto` dentro do empréstimo (lista e detalhe) ganham `foto_atualizada_em`, que é `null` sem foto. O frontend usa esse campo como versão da imagem.
- **Tratamento da imagem (Pillow):**
  - aceita JPEG, PNG e WebP de até 5 MB;
  - recusa "bombas de descompressão" (limite de pixels);
  - aplica a rotação do EXIF;
  - reduz para no máximo 1024 px no lado maior;
  - salva em WebP (qualidade 80) sem nenhum metadado.
- **Mensagens:** "A foto deve ser uma imagem JPEG, PNG ou WebP" e "A foto deve ter até 5 MB".
- **Dependências novas:** `Pillow` e `python-multipart`.
- **Testes:** formatos, tamanho, arquivo que não é imagem, GPS removido, redução, permissões, isolamento entre contas, exclusão em cascata.

## Frontend

- **Cliente da API:** aceita `FormData` como corpo (sem `Content-Type` JSON) e ganha um jeito de buscar imagem como Blob, com o token.
- **`FotoObjeto`:** busca a foto com o token e mostra por um endereço local temporário (object URL), com um cache em memória por `id + versão`. Sem foto, mostra um quadro neutro com o ícone da categoria.
- **Janela de objeto (novo/editar):**
  - campo "Foto (opcional)" com prévia e "Remover foto";
  - ao salvar, grava o objeto e depois envia ou remove a foto;
  - erros da foto aparecem na janela.
- **Detalhe do objeto:** mostra a foto.
- **Início:**
  - seção "Empréstimos em aberto" com os cartões em grade (1 coluna no celular), usando `GET /emprestimos?situacao=Vigente&situacao=Atrasado`;
  - sem empréstimos em aberto, mostra "Nenhum empréstimo em aberto".
  - O administrador vê os da conta escolhida (RN72).

## Espec

- Regra nova RN79 (foto do objeto) e regra nova RN80 (cartões de empréstimos em aberto no Início).
- HU02/HU04 com o campo de foto; HU13 com a seção nova.
- Seção 8 com a tabela da foto; roadmap v1.1 sem a imagem; D28 revista e D43 nova.
- Cópia em `frontend/docs/`; contratos nos `CLAUDE.md`.

## Minhas escolhas (o dono pode mudar)

- Limite de 5 MB, 1024 px e WebP.
- Enviar ou remover a foto exige a permissão **editar** de objetos, inclusive logo depois de cadastrar.
- Os cartões não ficam na lista de objetos, só no Início; a foto aparece também no detalhe do objeto.
- Ordem dos cartões: a mesma da lista de empréstimos (data limite mais próxima primeiro).
