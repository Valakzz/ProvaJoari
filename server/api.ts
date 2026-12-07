import bcrypt from 'bcryptjs'
import express, { type NextFunction, type Request, type Response } from 'express'
import { Comentario } from '../src/db/schema/Comentario'
import { Filme } from '../src/db/schema/Filme'
import { Usuario } from '../src/db/schema/Usuario'
import { gerarToken, verificarToken, type DadosDoToken } from '../src/lib/jwt'

// Todas as rotas da API (o index.ts coloca o prefixo /api na frente)
export const api = express.Router()

// ---------- Login pela API (JWT) ----------

// Rotas que gravam no banco só funcionam com login, igual ao site.
// O token vai no cabeçalho:  Authorization: Bearer <token>
// (o token sai do POST /api/login, logo abaixo)
function exigirToken(req: Request, res: Response, next: NextFunction) {
  const [tipo, token] = (req.headers.authorization ?? '').split(' ')
  const usuario = tipo === 'Bearer' && token ? verificarToken(token) : null
  if (!usuario) {
    res.status(401).json({ erro: 'Faça login: envie o cabeçalho Authorization: Bearer <token>' })
    return
  }
  res.locals.usuario = usuario // quem está logado, para as rotas usarem
  next()
}

// Confere email e senha e devolve o token  (body: { email, senha })
api.post('/login', async (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase()
  const senha = String(req.body?.senha ?? '')
  const usuario = await Usuario.findOne({ where: { email } })
  const senhaCerta = usuario && (await bcrypt.compare(senha, usuario.get('senha') as string))
  if (!usuario || !senhaCerta) {
    res.status(401).json({ erro: 'Email ou senha incorretos' })
    return
  }
  const token = gerarToken({
    id: usuario.get('id') as number,
    nome: usuario.get('nome') as string,
    email: usuario.get('email') as string,
  })
  res.json({ token })
})

// ---------- Filmes ----------

// Pega só os campos que podem ser gravados (ninguém troca o id ou as datas pelo body)
function dadosDoFilme(body: Record<string, unknown> = {}) {
  const { titulo, ano, nota, capa, sinopse, assistido } = body
  return { titulo, ano, nota, capa, sinopse, assistido }
}

// Lista todos os filmes  (SELECT * FROM Filmes)
api.get('/filmes', async (_req, res) => {
  const filmes = await Filme.findAll()
  res.json(filmes)
})

// Busca um filme pelo id, junto com os comentários dele (mais novos primeiro)
// O "include" faz um JOIN entre Filmes e Comentarios
api.get('/filmes/:id', async (req, res) => {
  const filme = await Filme.findByPk(Number(req.params.id), {
    include: Comentario,
    order: [[Comentario, 'createdAt', 'DESC']],
  })
  if (!filme) {
    res.status(404).json({ erro: 'Filme não encontrado' })
    return
  }
  res.json(filme)
})

// Cadastra um filme novo  (INSERT INTO Filmes ...)
api.post('/filmes', exigirToken, async (req, res) => {
  const filme = await Filme.create(dadosDoFilme(req.body))
  res.status(201).json(filme)
})

// Altera um filme que já existe  (UPDATE Filmes SET ... WHERE id = ?)
api.put('/filmes/:id', exigirToken, async (req, res) => {
  const filme = await Filme.findByPk(Number(req.params.id))
  if (!filme) {
    res.status(404).json({ erro: 'Filme não encontrado' })
    return
  }
  await filme.update(dadosDoFilme(req.body))
  res.json(filme)
})

// Exclui um filme e os comentários dele  (DELETE FROM ... WHERE ...)
api.delete('/filmes/:id', exigirToken, async (req, res) => {
  const filme = await Filme.findByPk(Number(req.params.id))
  if (!filme) {
    res.status(404).json({ erro: 'Filme não encontrado' })
    return
  }
  await Comentario.destroy({ where: { FilmeId: Number(req.params.id) } }) // primeiro os comentários
  await filme.destroy()
  res.status(204).end() // 204 = deu certo, sem conteúdo na resposta
})

// Cria um comentário em um filme  (INSERT INTO Comentarios ...)
// O nome vem do token, não do body: ninguém comenta se passando por outra pessoa.
api.post('/filmes/:id/comentarios', exigirToken, async (req, res) => {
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
    UsuarioId: usuario.id, // e ao autor
  })
  res.status(201).json(comentario)
})
