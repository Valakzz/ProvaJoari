import Link from 'next/link'
import { comentar, editarComentario } from '@/actions/filmes'
import type { Comentario } from '@/types'

interface Props {
  filmeId: number
  comentarios: Comentario[] // comentários que vieram junto com o filme
  nomeUsuario: string | null // quem está logado (null = ninguém)
  usuarioId: number | null // id de quem está logado (null = ninguém)
}

// Lista de comentários de um filme + formulário para comentar (só com login)
// O form chama a Server Action "comentar"; depois dela a página é montada de novo
// com o comentário no topo, e o React limpa o formulário sozinho.
// O autor logado vê também um "Editar" nos próprios comentários. Esconder o botão
// dos outros é só conforto: quem garante a regra é a Server Action editarComentario.
export default function Comentarios({ filmeId, comentarios, nomeUsuario, usuarioId }: Props) {
  return (
    <section className="comentarios">
      <h2 className="titulo-secao">💬 Comentários</h2>

      {nomeUsuario ? (
        <form className="form-comentario" action={comentar}>
          {/* Campo escondido: envia o id do filme junto com o texto */}
          <input type="hidden" name="filmeId" value={filmeId} />
          <span className="avatar">{nomeUsuario[0].toUpperCase()}</span>
          <input name="texto" placeholder={`Comentar como ${nomeUsuario}...`} required />
          <button type="submit">Comentar</button>
        </form>
      ) : (
        <p className="aviso">
          <Link href={`/login?voltar=/filmes/${filmeId}`}>Entre</Link> ou{' '}
          <Link href={`/cadastro?voltar=/filmes/${filmeId}`}>crie uma conta</Link> para comentar.
        </p>
      )}

      {comentarios.length === 0 && <p>Seja o primeiro a comentar!</p>}

      {comentarios.map((c) => {
        const ehMeu = usuarioId !== null && c.UsuarioId === usuarioId
        const foiEditado = c.updatedAt !== c.createdAt
        return (
          <div key={c.id} className="comentario">
            <span className="avatar">{c.nome[0].toUpperCase()}</span>
            <div className="comentario-corpo">
              <strong>{c.nome}</strong>{' '}
              <small>
                {new Date(c.createdAt).toLocaleDateString('pt-BR')}
                {foiEditado && ' · editado'}
              </small>
              <p>{c.texto}</p>

              {ehMeu && (
                // <details> abre e fecha sem JavaScript. O key muda depois de salvar,
                // então o React monta o bloco de novo, já fechado.
                <details key={c.updatedAt} className="editar-comentario">
                  <summary>✏️ Editar</summary>
                  <form className="form-comentario" action={editarComentario}>
                    <input type="hidden" name="id" value={c.id} />
                    <input name="texto" defaultValue={c.texto} required />
                    <button type="submit">Salvar</button>
                  </form>
                </details>
              )}
            </div>
          </div>
        )
      })}
    </section>
  )
}
