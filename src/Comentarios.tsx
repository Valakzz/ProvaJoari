import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useUsuario } from './components'
import type { Comentario } from './types'

interface Props {
  filmeId: number
  iniciais: Comentario[] // comentários que vieram junto com o filme
}

// Lista de comentários de um filme + formulário para comentar (só com login)
// O nome não é digitado: a API pega do token de quem está logado.
// O autor logado vê também um "Editar" nos próprios comentários. Esconder o botão
// dos outros é só conforto: quem garante a regra é a API (PUT /api/comentarios/:id).
export default function Comentarios({ filmeId, iniciais }: Props) {
  const [comentarios, setComentarios] = useState(iniciais)
  const { usuario, setUsuario } = useUsuario()

  // Envia o comentário para a API e coloca ele no topo da lista
  async function comentar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const dados = Object.fromEntries(new FormData(form))

    const res = await fetch(`/api/filmes/${filmeId}/comentarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados),
    })
    if (res.status === 401) return setUsuario(null) // o token venceu: precisa entrar de novo
    const novo: Comentario = await res.json()

    setComentarios([novo, ...comentarios])
    form.reset()
  }

  // Envia o texto novo para a API e troca o comentário na lista
  async function editar(e: FormEvent<HTMLFormElement>, id: number) {
    e.preventDefault()
    const dados = Object.fromEntries(new FormData(e.currentTarget))

    const res = await fetch(`/api/comentarios/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados),
    })
    if (res.status === 401) return setUsuario(null)
    if (!res.ok) return
    const alterado: Comentario = await res.json()

    setComentarios(comentarios.map((c) => (c.id === id ? alterado : c)))
  }

  return (
    <section className="comentarios">
      <h2 className="titulo-secao">💬 Comentários</h2>

      {usuario ? (
        <form className="form-comentario" onSubmit={comentar}>
          <span className="avatar">{usuario.nome[0].toUpperCase()}</span>
          <input name="texto" placeholder={`Comentar como ${usuario.nome}...`} required />
          <button type="submit">Comentar</button>
        </form>
      ) : (
        <p className="aviso">
          <Link to={`/login?voltar=/filmes/${filmeId}`}>Entre</Link> ou{' '}
          <Link to={`/cadastro?voltar=/filmes/${filmeId}`}>crie uma conta</Link> para comentar.
        </p>
      )}

      {comentarios.length === 0 && <p>Seja o primeiro a comentar!</p>}

      {comentarios.map((c) => {
        const ehMeu = usuario !== null && c.UsuarioId === usuario.id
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
                // <details> abre e fecha sozinho. O key muda depois de salvar,
                // então o React monta o bloco de novo, já fechado.
                <details key={c.updatedAt} className="editar-comentario">
                  <summary>✏️ Editar</summary>
                  <form className="form-comentario" onSubmit={(e) => editar(e, c.id)}>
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
