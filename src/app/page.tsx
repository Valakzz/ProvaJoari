import Link from 'next/link'
import Capa from '@/components/Capa'
import { listarFilmes } from '@/db/consultas/filmes'
import type { Filme } from '@/types'

// Sempre lê o banco a cada acesso (sem isso, o Next montaria a página uma vez só, no build)
export const dynamic = 'force-dynamic'

// Biblioteca (/): página PÚBLICA. Server Component, busca os filmes direto no banco
export default async function ListaFilmes() {
  const filmes: Filme[] = await listarFilmes()

  return (
    <>
      <h1 className="titulo-secao">Todos os filmes</h1>
      <section className="grade">
        {filmes.map((filme) => (
          <Link key={filme.id} href={`/filmes/${filme.id}`} className="cartao">
            <Capa filme={filme} />
            <strong>{filme.titulo}</strong>
            <small><span className="estrela">★</span> {filme.nota} &nbsp;|&nbsp; {filme.ano}</small>
          </Link>
        ))}
      </section>
    </>
  )
}
