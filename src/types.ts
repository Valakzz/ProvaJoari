// Formato de um filme, igual ao que a API devolve
export interface Filme {
  id: number
  titulo: string
  ano: number
  nota: number
  sinopse: string
  capa: string
  assistido: boolean
  Comentarios?: Comentario[] // só vem na busca de um filme (GET /api/filmes/:id)
}

// Formato de um comentário
export interface Comentario {
  id: number
  nome: string
  texto: string
  UsuarioId: number | null // autor (null = comentário antigo, sem dono)
  createdAt: string // data em que foi criado
  updatedAt: string // data da última alteração
}

// Formato do usuário logado, igual ao que vai dentro do token (GET /api/eu)
export interface Usuario {
  id: number
  nome: string
  email: string
}
