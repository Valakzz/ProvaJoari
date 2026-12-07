import { notFound } from 'next/navigation'
import BotaoExcluir from '@/components/BotaoExcluir'
import FormFilme from '@/components/FormFilme'
import { buscarFilme } from '@/db/consultas/filmes'
import { exigirLogin } from '@/lib/sessao'
import type { Filme } from '@/types'

// O Next entrega o id da URL em "params" (é preciso usar await para ler)
interface Props {
  params: Promise<{ id: string }>
}

// Edição do filme (/filmes/1/editar): página RESTRITA, só abre com login
export default async function EditarFilme({ params }: Props) {
  const { id } = await params // pega o id da URL: /filmes/[id]/editar
  await exigirLogin(`/filmes/${id}/editar`) // sem token válido, vai para o login

  const filme: Filme | null = await buscarFilme(id) // para preencher o formulário
  if (!filme) notFound()

  return (
    <>
      <h1 className="titulo-secao">Editar filme</h1>
      <FormFilme filme={filme} textoBotao="Salvar alterações" />
      <BotaoExcluir filme={filme} />
    </>
  )
}
