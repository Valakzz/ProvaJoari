import bcrypt from 'bcryptjs'
import express, { type NextFunction, type Request, type Response } from 'express'
import jwt from 'jsonwebtoken'
import { Comentario, Usuario } from './Comentario.ts'
import { Filme } from './Filme.ts'

// Todas as rotas da API (o index.ts coloca o prefixo /api na frente)
export const api = express.Router()

// ---------- Login com JWT ----------

// O segredo é a "chave" que assina o token. Quem tem o segredo consegue criar tokens válidos,
// então ele só pode existir no servidor.
// ⚠️ O valor padrão abaixo é só para a aula. Em produção, defina a variável JWT_SEGREDO.
const SEGREDO = process.env.JWT_SEGREDO ?? 'segredo-de-aula-nao-use-em-producao'

// Nome do cookie onde o navegador guarda o token
const COOKIE_TOKEN = 'token'

// O que vai dentro do token (o "payload"). Qualquer um consegue LER o payload
// (ele só está em Base64), por isso nunca coloque a senha aqui.
interface DadosDoToken {
  id: number
  nome: string
  email: string
}

// Confere o token: se a assinatura não bate (alguém mexeu no token) ou se ele venceu,
// o jwt.verify lança um erro, e aqui devolvemos null
function verificarToken(token: string): DadosDoToken | null {
  try {
    const { id, nome, email } = jwt.verify(token, SEGREDO) as DadosDoToken
    return { id, nome, email }
  } catch {
    return null
  }
}

// Devolve o usuário logado (os dados de dentro do token) ou null se não houver login.
// O token vem do cookie "token" (o navegador manda sozinho) ou do cabeçalho
// Authorization: Bearer <token> (para testar a API no Postman/Insomnia)
function usuarioLogado(req: Request) {
  const [tipo, tokenDoCabecalho] = (req.headers.authorization ?? '').split(' ')
  const token = req.cookies?.[COOKIE_TOKEN] ?? (tipo === 'Bearer' ? tokenDoCabecalho : undefined)
  return token ? verificarToken(token) : null
}

// Middleware: colocado antes das rotas que só podem rodar com login.
// Sem token válido, responde 401 e a rota nem chega a rodar.
// Esconder o botão na tela não basta: qualquer um pode chamar a API direto.
function exigirLogin(req: Request, res: Response, next: NextFunction) {
  const usuario = usuarioLogado(req)
  if (!usuario) {
    res.status(401).json({ erro: 'Faça login para continuar' })
    return
  }
  res.locals.usuario = usuario // quem está logado, para as rotas usarem
  next()
}

// Cadastro: guarda o usuário com a senha transformada em hash  (body: { nome, email, senha })
api.post('/usuarios', async (req, res) => {
  const nome = String(req.body?.nome ?? '').trim()
  const email = String(req.body?.email ?? '').trim().toLowerCase()
  const senha = String(req.body?.senha ?? '')

  if (!nome || !email || !senha) {
    res.status(400).json({ erro: 'Preencha todos os campos' })
    return
  }
  if (senha.length < 6) {
    res.status(400).json({ erro: 'A senha precisa ter pelo menos 6 caracteres' })
    return
  }
  if (await Usuario.findOne({ where: { email } })) {
    res.status(409).json({ erro: 'Este email já está cadastrado' })
    return
  }

  // bcrypt.hash transforma "123456" em algo como "$2b$10$Kq3...". Não dá para voltar atrás.
  const hash = await bcrypt.hash(senha, 10)
  const usuario = await Usuario.create({ nome, email, senha: hash })
  res.status(201).json({ id: usuario.get('id'), nome, email }) // nunca devolve a senha
})

// Login: confere email e senha e entrega o token ao navegador num cookie  (body: { email, senha })
api.post('/login', async (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase()
  const senha = String(req.body?.senha ?? '')

  // 1. Procura o usuário pelo email  (SELECT * FROM Usuarios WHERE email = ?)
  const usuario = await Usuario.findOne({ where: { email } })

  // 2. Compara a senha digitada com o hash guardado no banco
  const senhaCerta = usuario && (await bcrypt.compare(senha, usuario.get('senha') as string))
  if (!usuario || !senhaCerta) {
    // A mesma mensagem para os dois casos: assim ninguém descobre quais emails existem
    res.status(401).json({ erro: 'Email ou senha incorretos' })
    return
  }

  // 3. Gera o token com os dados do usuário (sem a senha!). Ele vale por 1 hora.
  const dados: DadosDoToken = {
    id: usuario.get('id') as number,
    nome: usuario.get('nome') as string,
    email: usuario.get('email') as string,
  }
  const token = jwt.sign(dados, SEGREDO, { expiresIn: '1h' })

  // 4. Grava o token num cookie. httpOnly: o JavaScript da página não consegue ler o cookie,
  //    o que protege o token de scripts maliciosos (XSS). O navegador o envia sozinho à API.
  res.cookie(COOKIE_TOKEN, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production', // em produção, só por HTTPS
    maxAge: 60 * 60 * 1000, // 1 hora (em milissegundos), igual à validade do token
  })
  res.json({ ...dados, token }) // o token também vai no corpo, para testar a API com Bearer
})

// Logout: com JWT, o servidor não guarda sessão nenhuma. Sair é só apagar o cookie.
api.post('/logout', (_req, res) => {
  res.clearCookie(COOKIE_TOKEN)
  res.status(204).end()
})

// Quem está logado? O React chama ao abrir o site (devolve null se ninguém)
api.get('/eu', (req, res) => {
  res.json(usuarioLogado(req))
})

// ---------- Filmes ----------

// Pega só os campos que podem ser gravados (ninguém troca o id ou as datas pelo body)
// Campo vazio vira null, e não ""
function dadosDoFilme(body: Record<string, unknown> = {}) {
  const { titulo, ano, nota, capa, sinopse } = body
  return { titulo, ano: ano || null, nota: nota || null, capa, sinopse }
}

// Lista todos os filmes  (SELECT * FROM Filmes)
api.get('/filmes', async (_req, res) => {
  const filmes = await Filme.findAll()
  res.json(filmes)
})

// Busca um filme pelo id, junto com os comentários dele (mais novos primeiro)
// O "include" faz um JOIN entre Filmes e Comentarios
api.get('/filmes/:id', async (req, res) => {
  const filme = await Filme.findByPk(req.params.id, {
    include: Comentario,
    order: [[Comentario, 'createdAt', 'DESC']],
  })
  if (!filme) {
    res.status(404).json({ erro: 'Filme não encontrado' })
    return
  }
  res.json(filme)
})

// Cadastra um filme novo  (INSERT INTO Filmes ...)  — só com login
api.post('/filmes', exigirLogin, async (req, res) => {
  const filme = await Filme.create(dadosDoFilme(req.body))
  res.status(201).json(filme)
})

// Altera um filme que já existe  (UPDATE Filmes SET ... WHERE id = ?)  — só com login
api.put('/filmes/:id', exigirLogin, async (req, res) => {
  const filme = await Filme.findByPk(Number(req.params.id))
  if (!filme) {
    res.status(404).json({ erro: 'Filme não encontrado' })
    return
  }
  await filme.update(dadosDoFilme(req.body))
  res.json(filme)
})

// Exclui um filme e os comentários dele  (DELETE FROM ... WHERE ...)  — só com login
api.delete('/filmes/:id', exigirLogin, async (req, res) => {
  const filme = await Filme.findByPk(Number(req.params.id))
  if (!filme) {
    res.status(404).json({ erro: 'Filme não encontrado' })
    return
  }
  await Comentario.destroy({ where: { FilmeId: Number(req.params.id) } }) // primeiro os comentários
  await filme.destroy()
  res.status(204).end() // 204 = deu certo, sem conteúdo na resposta
})

// ---------- Comentários ----------

// Cria um comentário em um filme  (INSERT INTO Comentarios ...)  — só com login
// O nome NÃO vem do body: vem do token do usuário logado, então ninguém
// consegue comentar se passando por outra pessoa.
api.post('/filmes/:id/comentarios', exigirLogin, async (req, res) => {
  const usuario = res.locals.usuario as DadosDoToken
  const filme = await Filme.findByPk(Number(req.params.id))
  if (!filme) {
    res.status(404).json({ erro: 'Filme não encontrado' })
    return
  }
  const comentario = await Comentario.create({
    nome: usuario.nome,
    texto: req.body?.texto,
    FilmeId: Number(req.params.id), // liga o comentário ao filme
    UsuarioId: usuario.id, // e ao autor: só ele poderá editar
  })
  res.status(201).json(comentario)
})

// Edita o texto de um comentário  (UPDATE Comentarios SET texto = ? WHERE id = ?)
// Só com login E só se o comentário for de quem está logado. A conferência é feita aqui,
// no servidor, comparando o UsuarioId do comentário com o id que está dentro do token.
api.put('/comentarios/:id', exigirLogin, async (req, res) => {
  const usuario = res.locals.usuario as DadosDoToken
  const comentario = await Comentario.findByPk(Number(req.params.id))
  if (!comentario) {
    res.status(404).json({ erro: 'Comentário não encontrado' })
    return
  }
  if (comentario.get('UsuarioId') !== usuario.id) {
    res.status(403).json({ erro: 'Você só pode editar os seus comentários' }) // 403 = proibido
    return
  }
  const texto = String(req.body?.texto ?? '').trim()
  if (!texto) {
    res.status(400).json({ erro: 'O comentário não pode ficar vazio' })
    return
  }
  await comentario.update({ texto })
  res.json(comentario)
})
