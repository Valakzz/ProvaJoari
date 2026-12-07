import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { verificarToken } from './jwt'

// Nome do cookie onde o navegador guarda o token
export const COOKIE_TOKEN = 'token'

// Devolve o usuário logado (os dados de dentro do token) ou null se não houver login.
// O navegador manda o cookie sozinho em toda requisição, e o servidor lê com cookies().
export async function usuarioLogado() {
  const token = (await cookies()).get(COOKIE_TOKEN)?.value
  if (!token) return null
  const dados = verificarToken(token)
  if (!dados) return null
  return { ...dados, token }
}

// Usada pelas páginas e pelas Server Actions que só podem rodar com login.
// Sem token válido, manda para o login; depois de entrar, o usuário volta para "voltar".
export async function exigirLogin(voltar = '/') {
  const usuario = await usuarioLogado()
  if (!usuario) {
    const erro = encodeURIComponent('Faça login para continuar')
    redirect(`/login?erro=${erro}&voltar=${encodeURIComponent(voltar)}`)
  }
  return usuario
}

// Só aceita endereços do próprio site ("/filmes/1"), nunca de outro ("https://..." ou "//site")
export function enderecoSeguro(voltar: unknown) {
  const texto = String(voltar ?? '')
  return texto.startsWith('/') && !texto.startsWith('//') ? texto : '/'
}
