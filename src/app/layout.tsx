import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import Topo from '@/components/Topo'
import './globals.css'

export const metadata: Metadata = {
  title: 'Filmes Nacionais',
  icons: { icon: '/favicon.svg' },
}

interface Props {
  children: ReactNode // a página que está sendo aberta
}

// Layout: envolve todas as páginas (o Topo aparece em todas)
export default function Layout({ children }: Props) {
  return (
    <html lang="pt-BR">
      <body>
        <main className="app">
          <Topo />
          {children}
        </main>
      </body>
    </html>
  )
}
