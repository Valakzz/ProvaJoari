# Filmes — React + Sequelize + SQLite + JWT

## Requisitos

- **Node.js 20.17 ou mais novo** (confira com `node -v`). O driver `sqlite3` não funciona em versões antigas.

## Como rodar

```bash
npm install
npm run dev
```

Abra http://localhost:5173

Não precisa instalar o SQLite separadamente. O pacote `sqlite3` já traz o banco, e o arquivo `database.sqlite` é criado sozinho na primeira execução, com 10 filmes de exemplo.

### Levando o projeto para outra máquina

1. Copie a pasta **sem** a pasta `node_modules`. Ela tem arquivos compilados para o sistema de origem e não funciona em outro computador.
2. Na máquina nova, rode `npm install` e depois `npm run dev`.

### Se o SQLite der erro

- Rode `npm rebuild sqlite3`.
- Se o npm não conseguir baixar o driver pronto, ele tenta compilar. Para isso, a máquina precisa de:
  - **Mac:** `xcode-select --install`
  - **Linux:** `sudo apt install build-essential python3`
  - **Windows:** "Visual Studio Build Tools" com "Desenvolvimento para desktop com C++"
- Se o banco estiver estragado, apague o `database.sqlite`. Ele é recriado na próxima execução.

## Estrutura

- `server/` — API Express com Sequelize (porta 3001). Os dados ficam no arquivo `database.sqlite`.
  - `database.ts`: conexão com o SQLite
  - `Filme.ts` e `Comentario.ts`: os models (o `Usuario` fica no `Comentario.ts`); 1 filme tem N comentários e 1 usuário escreve N comentários (`hasMany` / `belongsTo`)
  - `api.ts`: as rotas (`/api/filmes`, `/api/filmes/:id/comentarios`, `/api/login`...) e o login com JWT
  - `migrations.ts`: cria as tabelas (`sync()`), atualiza bancos antigos e cadastra os filmes de exemplo
  - `index.ts`: junta tudo e sobe o servidor
- `src/` — React (Vite). Páginas: Biblioteca (`/`), filme com comentários (`/filmes/:id`), editar (`/filmes/:id/editar`), cadastrar (`/cadastrar`), entrar (`/login`) e criar conta (`/cadastro`).
  - `components.tsx`: `Topo` (mostra "Entrar / Criar conta" ou "Olá, fulano / Sair"), `Capa`, as páginas `Login` e `CadastroUsuario`, e o login no React: `LoginProvider`, `useUsuario()` e `SoComLogin`
- `public/media/` — as capas dos filmes, que funcionam sem internet. Os pôsteres foram tirados da Wikipedia e servem só para uso didático.

Para recomeçar do zero, apague o `database.sqlite`. Os 10 filmes de exemplo são criados de novo.

> Se você criar um campo novo no model, também precisa apagar o `database.sqlite`: o `sync()` cria tabelas, mas não altera uma tabela que já existe. Em projetos reais, isso é feito com *migrations*.

## Login com JWT

1. **Criar conta** (`POST /api/usuarios`): a senha passa pelo `bcrypt.hash` e só o hash vai para o banco.
2. **Entrar** (`POST /api/login`): a API busca o usuário pelo email e confere a senha com `bcrypt.compare`.
   Se estiver certa, cria o token com `jwt.sign` (vale 1 hora) e o guarda num **cookie httpOnly**.
3. **Rotas protegidas**: o middleware `exigirLogin` (em `server/api.ts`) confere o token com `jwt.verify`.
   Sem token válido, a API responde **401**. No React, as páginas restritas ficam dentro do `<SoComLogin>`
   (no `main.tsx`): sem login, vão para o `/login` e, depois de entrar, voltam para a página onde estavam.
4. **Sair** (`POST /api/logout`): a API apaga o cookie.

O JavaScript da página não consegue ler um cookie httpOnly. Por isso, ao abrir o site, o React pergunta
para a API quem está logado (`GET /api/eu`).

### O que é público e o que precisa de login

| Rota da API                                      | Precisa de login?                 |
| ------------------------------------------------ | :-------------------------------: |
| `POST /api/usuarios` (`{ nome, email, senha }`)  | não                               |
| `POST /api/login` (`{ email, senha }`)           | não (devolve o token)             |
| `POST /api/logout` e `GET /api/eu`               | não                               |
| `GET /api/filmes` e `GET /api/filmes/:id`        | não                               |
| `POST /api/filmes`                               | sim                               |
| `PUT /api/filmes/:id`                            | sim                               |
| `DELETE /api/filmes/:id`                         | sim                               |
| `POST /api/filmes/:id/comentarios` (`{ texto }`) | sim (o nome vem do token)         |
| `PUT /api/comentarios/:id` (`{ texto }`)         | sim, e só o autor do comentário   |

A verificação é feita **na API**: esconder um botão não basta, porque qualquer um pode chamar a API direto.

Para testar a API no Postman/Insomnia, faça o `POST /api/login` e mande o token no cabeçalho
`Authorization: Bearer <token>`.

### O segredo do JWT

A API assina os tokens com um segredo. Para a aula, existe um valor padrão no código (`server/api.ts`).
Em um projeto de verdade, defina a variável de ambiente `JWT_SEGREDO`.

### Para testar

- Abra `/cadastrar` sem login: você vai parar no `/login`. Crie uma conta, entre, e você volta para o cadastro.
- No DevTools (Application → Cookies) veja o cookie `token`. Cole o valor em https://jwt.io para ler o payload.
- Edite uma letra do cookie no DevTools: o token deixa de valer e a API passa a responder 401.
