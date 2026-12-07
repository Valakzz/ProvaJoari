import Link from 'next/link'
import { notFound } from 'next/navigation'
import Capa from '@/components/Capa'
import Comentarios from '@/components/Comentarios'
import { buscarFilme } from '@/db/consultas/filmes'
import { usuarioLogado } from '@/lib/sessao'
import type { Filme } from '@/types'

// O Next entrega o id da URL em "params" (é preciso usar await para ler)
interface Props {
  params: Promise<{ id: string }>
}

// Detalhe do filme (/filmes/1) com os comentários: página PÚBLICA.
// Quem está logado vê também o botão de editar e o formulário de comentário.
export default async function DetalheFilme({ params }: Props) {
  const { id } = await params // pega o id da URL: /filmes/[id]
  const filme: Filme | null = await buscarFilme(id)
  if (!filme) notFound() // mostra a página 404
  const usuario = await usuarioLogado()

  return (
    <>
      <section className="detalhe" style={{ backgroundImage: `url("${filme.capa}")` }}>
        <Capa filme={filme} />
        <div>
          <div className="acoes">
            <Link href="/" className="voltar">← Voltar</Link>
            {usuario && <Link href={`/filmes/${filme.id}/editar`} className="voltar">✏️ Editar</Link>}
          </div>
          <h1>{filme.titulo}</h1>
          <p className="info">
            <span className="estrela">★</span> {filme.nota} &nbsp;|&nbsp; {filme.ano}
          </p>
          <p>{filme.sinopse}</p>
        </div>
      </section>

      <Comentarios
        filmeId={filme.id}
        comentarios={filme.Comentarios ?? []}
        nomeUsuario={usuario?.nome ?? null}
        usuarioId={usuario?.id ?? null}
      />
    </>
  )
}
