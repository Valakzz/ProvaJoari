'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

// A "pílula" com os links principais.
// É um Client Component porque o usePathname() (qual é a página atual) só existe no navegador;
// com ele, o link da página atual recebe a classe "active".
// "logado" vem do Topo (Server Component), que lê o cookie: o link de cadastrar só aparece com login.
export default function Navegacao({ logado }: { logado: boolean }) {
  const pathname = usePathname()

  return (
    <nav className="pilula">
      <Link href="/" className={pathname === '/' ? 'active' : ''}>📚 Biblioteca</Link>
      {logado && (
        <Link href="/cadastrar" className={pathname.startsWith('/cadastrar') ? 'active' : ''}>
          ➕ Cadastrar filme
        </Link>
      )}
    </nav>
  )
}
