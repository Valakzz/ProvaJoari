'use server'

// Server Actions dos filmes: funções que rodam no servidor, chamadas direto pelos formulários.
// Elas substituem as rotas POST, PUT e DELETE da antiga API Express.
// Todas começam com exigirLogin(): esconder o botão na tela não basta, porque uma
// Server Action pode ser chamada direto. Quem confere o token é sempre o servidor.
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { Comentario } from '@/db/schema/Comentario'
import { Filme } from '@/db/schema/Filme'
import { exigirLogin } from '@/lib/sessao'

// Pega os campos do formulário de filme
function dadosDoFilme(formData: FormData) {
  return {
    titulo: formData.get('titulo'),
    ano: formData.get('ano') || null, // campo vazio vira null, e não ""
    nota: formData.get('nota') || null,
    capa: formData.get('capa'),
    sinopse: formData.get('sinopse'),
  }
}

// Cadastra um filme novo  (INSERT INTO Filmes ...) e abre a página dele
export async function cadastrarFilme(formData: FormData) {
  await exigirLogin('/cadastrar')
  const filme = await Filme.create(dadosDoFilme(formData))
  revalidatePath('/')
  redirect(`/filmes/${filme.get('id')}`)
}

// Altera um filme que já existe  (UPDATE Filmes SET ... WHERE id = ?) e volta para o detalhe
// O id vem do campo escondido (type="hidden") do formulário de edição
export async function salvarFilme(formData: FormData) {
  const id = Number(formData.get('id'))
  await exigirLogin(`/filmes/${id}/editar`)
  const filme = await Filme.findByPk(id)
  if (!filme) return
  await filme.update(dadosDoFilme(formData))
  revalidatePath('/')
  revalidatePath(`/filmes/${id}`)
  redirect(`/filmes/${id}`)
}

// Exclui um filme e os comentários dele  (DELETE FROM ... WHERE ...) e volta para a Biblioteca
export async function excluirFilme(id: number) {
  await exigirLogin(`/filmes/${id}/editar`)
  const filme = await Filme.findByPk(id)
  if (!filme) return
  await Comentario.destroy({ where: { FilmeId: id } }) // primeiro os comentários
  await filme.destroy()
  revalidatePath('/')
  redirect('/')
}

// Cria um comentário em um filme  (INSERT INTO Comentarios ...)
// O nome NÃO vem do formulário: vem do token do usuário logado, então ninguém
// consegue comentar se passando por outra pessoa.
export async function comentar(formData: FormData) {
  const filmeId = Number(formData.get('filmeId'))
  const usuario = await exigirLogin(`/filmes/${filmeId}`)
  const filme = await Filme.findByPk(filmeId)
  if (!filme) return
  await Comentario.create({
    nome: usuario.nome,
    texto: formData.get('texto'),
    FilmeId: filmeId, // liga o comentário ao filme
    UsuarioId: usuario.id, // e ao autor: só ele poderá editar
  })
  revalidatePath(`/filmes/${filmeId}`)
}

// Edita o texto de um comentário  (UPDATE Comentarios SET texto = ? WHERE id = ?)
// Só com login E só se o comentário for de quem está logado. A conferência é feita aqui,
// no servidor, comparando o UsuarioId do comentário com o id que está dentro do token.
export async function editarComentario(formData: FormData) {
  const id = Number(formData.get('id'))
  const comentario = await Comentario.findByPk(id)
  if (!comentario) return
  const filmeId = comentario.get('FilmeId') as number
  const usuario = await exigirLogin(`/filmes/${filmeId}`)
  if (comentario.get('UsuarioId') !== usuario.id) return // não é o dono: não muda nada

  const texto = String(formData.get('texto') ?? '').trim()
  if (!texto) return
  await comentario.update({ texto })
  revalidatePath(`/filmes/${filmeId}`)
}
