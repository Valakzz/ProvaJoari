// O Next chama register() uma vez, quando o servidor sobe.
// É aqui que o banco é preparado: cria as tabelas e os filmes de exemplo, se precisar.
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { migrar } = await import('./db/migrations/migrar')
    await migrar()
  }
}
