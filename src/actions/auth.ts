'use server'

// Server Actions de cadastro, login e logout (JWT).
// Cada action recebe um FormData: os campos do formulário, pelo atributo "name".
import bcrypt from 'bcryptjs'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { Usuario } from '@/db/schema/Usuario'
import { gerarToken } from '@/lib/jwt'
import { COOKIE_TOKEN, enderecoSeguro } from '@/lib/sessao'

// Volta para uma página com uma mensagem na URL (?erro=... ou ?ok=...).
// O encodeURIComponent protege os acentos e os espaços da mensagem.
function voltarCom(pagina: string, tipo: 'erro' | 'ok', mensagem: string, voltar = '/'): never {
  redirect(`${pagina}?${tipo}=${encodeURIComponent(mensagem)}&voltar=${encodeURIComponent(voltar)}`)
}

// Cadastro: guarda o usuário com a senha transformada em hash
export async function cadastrarUsuario(formData: FormData) {
  const nome = String(formData.get('nome') ?? '').trim()
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const senha = String(formData.get('senha') ?? '')
  const voltar = enderecoSeguro(formData.get('voltar'))

  if (!nome || !email || !senha) voltarCom('/cadastro', 'erro', 'Preencha todos os campos', voltar)
  if (senha.length < 6) voltarCom('/cadastro', 'erro', 'A senha precisa ter pelo menos 6 caracteres', voltar)
  if (await Usuario.findOne({ where: { email } })) {
    voltarCom('/cadastro', 'erro', 'Este email já está cadastrado', voltar)
  }

  // bcrypt.hash transforma "123456" em algo como "$2b$10$Kq3...". Não dá para voltar atrás.
  const hash = await bcrypt.hash(senha, 10)
  await Usuario.create({ nome, email, senha: hash })

  voltarCom('/login', 'ok', 'Cadastro feito! Agora é só entrar', voltar)
}

// Login: confere email e senha e, se estiverem certos, entrega o token ao navegador num cookie
export async function entrar(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const senha = String(formData.get('senha') ?? '')
  const voltar = enderecoSeguro(formData.get('voltar'))

  // 1. Procura o usuário pelo email  (SELECT * FROM Usuarios WHERE email = ?)
  const usuario = await Usuario.findOne({ where: { email } })

  // 2. Compara a senha digitada com o hash guardado no banco
  const senhaCerta = usuario && (await bcrypt.compare(senha, usuario.get('senha') as string))
  if (!usuario || !senhaCerta) {
    // A mesma mensagem para os dois casos: assim ninguém descobre quais emails existem
    voltarCom('/login', 'erro', 'Email ou senha incorretos', voltar)
  }

  // 3. Gera o token com os dados do usuário (sem a senha!)
  const token = gerarToken({
    id: usuario.get('id') as number,
    nome: usuario.get('nome') as string,
    email: usuario.get('email') as string,
  })

  // 4. Grava o token num cookie. httpOnly: o JavaScript da página não consegue ler o cookie,
  //    o que protege o token de scripts maliciosos (XSS). O navegador o envia sozinho ao servidor.
  ;(await cookies()).set(COOKIE_TOKEN, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production', // em produção, só por HTTPS
    maxAge: 60 * 60, // 1 hora, igual à validade do token
    path: '/',
  })

  redirect(voltar) // volta para a página que pediu o login (ou para a Biblioteca)
}

// Logout: com JWT, o servidor não guarda sessão nenhuma. Sair é só apagar o cookie do navegador.
export async function sair() {
  ;(await cookies()).delete(COOKIE_TOKEN)
  redirect('/')
}
