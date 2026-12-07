import Link from 'next/link'
import { sair } from '@/actions/auth'
import { usuarioLogado } from '@/lib/sessao'
import Navegacao from './Navegacao'

// Barra do topo, usada em todas as páginas (fica no layout.tsx).
// É um Server Component: roda no servidor, lê o cookie e sabe se há alguém logado.
export default async function Topo() {
  const usuario = await usuarioLogado()

  return (
    <header className="topo">
      <Link href="/" className="logo">🎬 Filmes Nacionais</Link>
      <Navegacao logado={!!usuario} />
      <div className="usuario">
        {usuario ? (
          <form action={sair}>
            <span>Olá, <strong>{usuario.nome}</strong></span>
            <button type="submit" className="botao-pequeno">Sair</button>
          </form>
        ) : (
          <>
            <Link href="/login" className="botao-pequeno">Entrar</Link>
            <Link href="/cadastro" className="botao-pequeno destaque">Criar conta</Link>
          </>
        )}
      </div>
    </header>
  )
}
