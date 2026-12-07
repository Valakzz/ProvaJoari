import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Comentarios from '../Comentarios'
import { Capa, Topo, useUsuario } from '../components'
import type { Filme } from '../types'

// Página PÚBLICA. Quem está logado vê também o botão de editar e o formulário de comentário.
export default function DetalheFilme() {
  const { id } = useParams() // pega o id da URL: /filmes/:id
  const [filme, setFilme] = useState<Filme | null>(null)
  const { usuario } = useUsuario()

  // Busca na API apenas o filme escolhido
  useEffect(() => {
    fetch(`/api/filmes/${id}`)
      .then((res) => res.json())
      .then(setFilme)
  }, [id])

  if (!filme) return <p>Carregando...</p>

  return (
    <main className="app">
      <Topo />

      <section className="detalhe" style={{ backgroundImage: `url("${filme.capa}")` }}>
        <Capa filme={filme} />
        <div>
          <div className="acoes">
            <Link to="/" className="voltar">← Voltar</Link>
            {usuario && <Link to={`/filmes/${filme.id}/editar`} className="voltar">✏️ Editar</Link>}
          </div>
          <h1>{filme.titulo}</h1>
          <p className="info">
            <span className="estrela">★</span> {filme.nota} &nbsp;|&nbsp; {filme.ano}
          </p>
          <p>{filme.sinopse}</p>
        </div>
      </section>

      <Comentarios key={filme.id} filmeId={filme.id} iniciais={filme.Comentarios ?? []} />
    </main>
  )
}
