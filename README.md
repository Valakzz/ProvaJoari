# Filmes — Next.js + Sequelize + SQLite + JWT

O app de filmes (antes React + Vite + Express, na pasta `react-sequelize`) migrado para **Next.js**,
com **cadastro e login de usuários usando JWT**.

## Requisitos

- **Node.js 20.17 ou mais novo** (confira com `node -v`). O driver `sqlite3` não funciona em versões antigas.

## Como rodar

```bash
npm install
npm run dev
```

Abra http://localhost:3000

O `npm run dev` prepara o banco e sobe **dois servidores** juntos:

- `[next]` o site Next.js, em http://localhost:3000
- `[api]` a API Express (o `server/` que veio do `react-sequelize`), em http://localhost:3001/api

Para subir só um deles: `npm run dev:next` (só o site) ou `npm run server` (só a API).

## O server Express (`server/`)

É a mesma API do projeto `react-sequelize`, agora usando os models de `src/db/` e o mesmo
`database.sqlite` do site. O que um grava, o outro enxerga.

- `server/index.ts`: sobe o Express na porta 3001 e roda as migrations
- `server/api.ts`: as rotas
- `server/migrar.ts`: prepara o banco antes de subir os dois servidores

| Rota                                 | Precisa de token? |
| ------------------------------------ | :---------------: |
| `POST /api/login` (`{ email, senha }`) | não (devolve o token) |
| `GET /api/filmes`                     | não               |
| `GET /api/filmes/:id`                 | não               |
| `POST /api/filmes`                    | sim               |
| `PUT /api/filmes/:id`                 | sim               |
| `DELETE /api/filmes/:id`              | sim               |
| `POST /api/filmes/:id/comentarios` (`{ texto }`) | sim (o nome vem do token) |

O token vai no cabeçalho `Authorization: Bearer <token>`. Crie a conta pelo site (`/cadastro`)
e depois faça o `POST /api/login` para pegar o token.

Para rodar a versão de produção: `npm run build` e depois `npm start`.

O arquivo `database.sqlite` é criado sozinho na primeira execução, com 10 filmes de exemplo e
a tabela de usuários vazia. Para recomeçar do zero, apague esse arquivo.

### O segredo do JWT

O servidor assina os tokens com um segredo. Para a aula, existe um valor padrão no código
(`src/lib/jwt.ts`). Em um projeto de verdade, copie o `.env.example` para `.env.local` e troque
o valor de `JWT_SEGREDO`.

### Se o SQLite der erro

- Rode `npm rebuild sqlite3`.
- Se o banco estiver estragado, apague o `database.sqlite`. Ele é recriado na próxima execução.

## O que mudou na migração (React + Express → Next.js)

| Antes (`react-sequelize`)                         | Agora (`filmes-next`)                                          |
| ------------------------------------------------- | -------------------------------------------------------------- |
| Vite (porta 5173) + Express (porta 3001)          | Um único app Next.js (porta 3000)                              |
| `react-router-dom` com `<Routes>` no `main.tsx`   | Rotas pelas pastas de `src/app/` (App Router)                  |
| Páginas buscam dados com `fetch('/api/...')`      | Páginas são **Server Components** e leem o banco direto        |
| Rotas `POST`, `PUT`, `DELETE` no `server/api.ts`  | **Server Actions** em `src/actions/filmes.ts`                  |
| `server/migrations.ts` chamado no `index.ts`      | `src/db/migrations/` chamado pelo `src/instrumentation.ts`     |
| `useParams()`, `useNavigate()`                    | `params` da página, `redirect()` e `revalidatePath()`          |

## Login com JWT: o fluxo

1. **Cadastro** (`cadastrarUsuario` em `src/actions/auth.ts`): a senha passa pelo `bcrypt.hash`
   e só o hash vai para o banco.
2. **Login** (`entrar`): o servidor busca o usuário pelo email e confere a senha com `bcrypt.compare`.
   Se estiver certa, cria o token com `jwt.sign` (vale 1 hora) e o guarda num **cookie httpOnly**.
3. **Páginas e ações protegidas**: o servidor lê o cookie e confere o token com `jwt.verify`
   (`usuarioLogado()` / `exigirLogin()` em `src/lib/sessao.ts`). Sem token válido, vai para o `/login`
   e, depois de entrar, volta para a página onde estava.
4. **Sair** (`sair`): o servidor apaga o cookie.

### O que é público e o que precisa de login

| Página / ação                         | Sem login | Com login |
| ------------------------------------- | :-------: | :-------: |
| Biblioteca (`/`) e detalhe do filme    | ✅        | ✅        |
| Cadastrar filme (`/cadastrar`)         | ❌ → login | ✅        |
| Editar / excluir filme                 | ❌ → login | ✅        |
| Comentar                               | ❌ → login | ✅ (o nome vem do token) |

A verificação é feita **nas páginas e também nas Server Actions**: esconder um botão não basta,
porque uma action pode ser chamada direto, sem passar pela tela.

## Estrutura

Tudo fica em `src/`:

- `app/`: as páginas. Cada pasta é uma rota.
  - `page.tsx`: Biblioteca (`/`)
  - `filmes/[id]/page.tsx`: filme com comentários (`/filmes/1`)
  - `filmes/[id]/editar/page.tsx`: editar e excluir (`/filmes/1/editar`), **restrita**
  - `cadastrar/page.tsx`: cadastrar filme (`/cadastrar`), **restrita**
  - `login/page.tsx` e `cadastro/page.tsx`: entrar e criar conta
  - `layout.tsx`: o que aparece em todas as páginas (título da aba e barra do topo)
- `actions/`: as **Server Actions** (`'use server'`)
  - `filmes.ts`: cadastrar, salvar, excluir e comentar
  - `auth.ts`: cadastrar usuário, entrar e sair
- `lib/`
  - `jwt.ts`: `gerarToken` (`jwt.sign`) e `verificarToken` (`jwt.verify`)
  - `sessao.ts`: `usuarioLogado()`, `exigirLogin()` e `enderecoSeguro()` (impede redirecionar para outro site)
- `components/`: `Topo` (mostra "Entrar / Criar conta" ou "Olá, fulano / Sair"), `Navegacao`, `Capa`,
  `FormFilme`, `Comentarios` e `BotaoExcluir`. Os que têm `'use client'` rodam no navegador.
- `db/`: tudo do banco (Sequelize)
  - `database.ts`: conexão com o SQLite
  - `schema/`: os models `Filme`, `Comentario` e `Usuario`
  - `consultas/filmes.ts`: `listarFilmes` e `buscarFilme`
  - `migrations/`: criam as tabelas (`sync()`), atualizam bancos antigos e cadastram os filmes de exemplo
- `instrumentation.ts`: o Next chama esse arquivo quando o servidor sobe; é ele que roda as migrations.
- `public/media/`: as capas dos filmes. Os pôsteres foram tirados da Wikipedia e servem só para uso didático.

## Para testar

- Abra `/cadastrar` sem login: você vai parar no `/login`. Crie uma conta, entre, e você volta para o cadastro.
- No DevTools (Application → Cookies) veja o cookie `token`. Cole o valor em https://jwt.io para ler o payload.
- Edite uma letra do cookie no DevTools: o token deixa de valer e as páginas restritas voltam a pedir login.
