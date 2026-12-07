import { sequelize } from '../database'
import '../schema/Filme' // registra os models antes do sync()
import '../schema/Comentario'
import '../schema/Usuario'
import { adicionarColunaAssistido } from './adicionarAssistido'
import { adicionarColunaUsuarioNoComentario } from './adicionarUsuarioNoComentario'
import { cadastrarFilmesDeExemplo } from './filmesDeExemplo'

// Prepara o banco ao iniciar o servidor (chamada pelo src/instrumentation.ts).
// Versão simples: o sync() cria as tabelas que ainda não existem (sem apagar nada),
// mas NÃO altera uma tabela que já existe. Em projetos maiores, isso é trabalho
// para migrations de verdade (sequelize-cli ou Umzug).
export async function migrar() {
  // Testa a conexão antes de tudo, para mostrar um erro claro se o SQLite não abrir
  try {
    await sequelize.authenticate()
  } catch (erro) {
    console.error(`
  ❌ Não foi possível abrir o banco SQLite.
     1. Confira a versão do Node (precisa ser 20.17 ou mais nova): node -v
     2. Instale as dependências nesta máquina: npm install
     3. Se continuar, reinstale o driver do SQLite: npm rebuild sqlite3
  Erro original:`, erro)
    throw erro // interrompe o servidor
  }

  await sequelize.sync() // 1. cria as tabelas que ainda não existem (Filmes, Comentarios e Usuarios)
  await adicionarColunaAssistido() // 2. atualiza tabelas antigas
  await adicionarColunaUsuarioNoComentario()
  await cadastrarFilmesDeExemplo() // 3. coloca os filmes de exemplo, se o banco estiver vazio
}
