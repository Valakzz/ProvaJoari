import jwt from 'jsonwebtoken'

// O segredo é a "chave" que assina o token. Quem tem o segredo consegue criar tokens válidos,
// então ele só pode existir no servidor.
// ⚠️ O valor padrão abaixo é só para a aula. Em produção, defina JWT_SEGREDO no .env.local
// (veja o .env.example) e nunca coloque o segredo no código.
const SEGREDO = process.env.JWT_SEGREDO ?? 'segredo-de-aula-nao-use-em-producao'

// O que vai dentro do token (o "payload"). Qualquer um consegue LER o payload
// (ele só está em Base64), por isso nunca coloque a senha aqui.
export interface DadosDoToken {
  id: number
  nome: string
  email: string
}

// Cria o token: header + payload + assinatura, separados por pontos
export function gerarToken(dados: DadosDoToken) {
  return jwt.sign(dados, SEGREDO, { expiresIn: '1h' }) // o token vale por 1 hora
}

// Confere o token: se a assinatura não bate (alguém mexeu no token) ou se ele venceu,
// o jwt.verify lança um erro, e aqui devolvemos null
export function verificarToken(token: string) {
  try {
    return jwt.verify(token, SEGREDO) as DadosDoToken & { iat: number; exp: number }
  } catch {
    return null
  }
}
