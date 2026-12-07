import { Comentario } from '../schema/Comentario'
import { Filme } from '../schema/Filme'

// Leituras do banco, usadas direto pelas páginas (Server Components).
// Elas substituem as rotas GET da antiga API Express.
// O JSON.parse(JSON.stringify(...)) transforma o resultado do Sequelize em um objeto
// simples (datas viram texto), no mesmo formato que a antiga API devolvia.

// Lista todos os filmes  (SELECT * FROM Filmes)
export async function listarFilmes() {
  const filmes = await Filme.findAll()
  return JSON.parse(JSON.stringify(filmes))
}

// Busca um filme pelo id, junto com os comentários dele (mais novos primeiro)
// O "include" faz um JOIN entre Filmes e Comentarios
// Se não encontrar, devolve null
export async function buscarFilme(id: string) {
  const filme = await Filme.findByPk(id, {
    include: Comentario,
    order: [[Comentario, 'createdAt', 'DESC']],
  })
  return JSON.parse(JSON.stringify(filme))
}
