import Link from 'next/link'
import { cadastrarUsuario } from '@/actions/auth'
import { enderecoSeguro } from '@/lib/sessao'

interface Props {
  searchParams: Promise<{ erro?: string; voltar?: string }> // ?erro=... vem na URL quando o cadastro falha
}

// Cadastro de usuário (/cadastro)
export default async function Cadastro({ searchParams }: Props) {
  const { erro, voltar } = await searchParams
  const destino = enderecoSeguro(voltar)

  return (
    <section className="caixa-auth">
      <h1 className="titulo-secao">Criar conta</h1>
      {erro && <p className="aviso erro">{erro}</p>}
      <form action={cadastrarUsuario} className="formulario uma-coluna">
        <input type="hidden" name="voltar" value={destino} />
        <label>Nome <input name="nome" autoComplete="name" required /></label>
        <label>Email <input name="email" type="email" autoComplete="email" required /></label>
        <label>Senha <input name="senha" type="password" minLength={6} autoComplete="new-password" required /></label>
        <button type="submit">Cadastrar</button>
      </form>
      <p>Já tem conta? <Link href={`/login?voltar=${encodeURIComponent(destino)}`}>Entrar</Link></p>
    </section>
  )
}
