import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Topo, useUsuario } from '../components'
import FormFilme from '../FormFilme'
import type { Filme } from '../types'

// Página RESTRITA (no main.tsx ela fica dentro do <SoComLogin>)
export default function EditarFilme() {
  const { id } = useParams() // pega o id da URL: /filmes/:id/editar
  const navigate = useNavigate()
  const { setUsuario } = useUsuario()
  const [filme, setFilme] = useState<Filme | null>(null)

  // Busca o filme para preencher o formulário
  useEffect(() => {
    fetch(`/api/filmes/${id}`)
      .then((res) => res.json())
      .then(setFilme)
  }, [id])

  // Envia os dados alterados para a API (PUT) e volta para o detalhe
  async function salvar(dados: Record<string, FormDataEntryValue>) {
    const res = await fetch(`/api/filmes/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados),
    })
    if (res.status === 401) return setUsuario(null) // o token venceu: o <SoComLogin> manda para o login
    navigate(`/filmes/${id}`)
  }

  // Pede confirmação, exclui o filme na API (DELETE) e volta para a Biblioteca
  async function excluir() {
    if (!confirm(`Excluir "${filme?.titulo}"? Os comentários dele também serão apagados.`)) return
    const res = await fetch(`/api/filmes/${id}`, { method: 'DELETE' })
    if (res.status === 401) return setUsuario(null)
    navigate('/')
  }

  if (!filme) return <p>Carregando...</p>

  return (
    <main className="app">
      <Topo />
      <h1 className="titulo-secao">Editar filme</h1>
      <FormFilme filme={filme} textoBotao="Salvar alterações" aoEnviar={salvar} />
      <button className="excluir" onClick={excluir}>🗑️ Excluir filme</button>
    </main>
  )
}
