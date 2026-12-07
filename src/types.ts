// Formato de um filme, igual ao que o banco devolve (src/db/consultas/filmes.ts)
export interface Filme {
  id: number
  titulo: string
  ano: number
  nota: number
  sinopse: string
  capa: string
  assistido: boolean
  Comentarios?: Comentario[] // só vem na busca de um filme (buscarFilme)
}

// Formato de um comentário
export interface Comentario {
  id: number
  nome: string
  texto: string
  createdAt: string // data em que foi criado
}
