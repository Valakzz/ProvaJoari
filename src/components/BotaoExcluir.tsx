'use client'

import { excluirFilme } from '@/actions/filmes'
import type { Filme } from '@/types'

interface Props {
  filme: Filme
}

// Pede confirmação e exclui o filme (Server Action), voltando para a Biblioteca
// É um Client Component porque o confirm() só existe no navegador
export default function BotaoExcluir({ filme }: Props) {
  async function excluir() {
    if (!confirm(`Excluir "${filme.titulo}"? Os comentários dele também serão apagados.`)) return
    await excluirFilme(filme.id)
  }

  return <button className="excluir" onClick={excluir}>🗑️ Excluir filme</button>
}
