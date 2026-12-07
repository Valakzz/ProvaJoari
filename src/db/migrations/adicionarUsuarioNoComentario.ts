import { DataTypes } from 'sequelize'
import { sequelize } from '../database'

// Migration: acrescenta a coluna "UsuarioId" (o autor) em bancos criados antes dela existir.
// (o sync() não adiciona colunas em uma tabela que já existe)
// Comentários antigos ficam com UsuarioId vazio (null): não têm dono, então ninguém os edita.
export async function adicionarColunaUsuarioNoComentario() {
  const queryInterface = sequelize.getQueryInterface()
  const colunas = await queryInterface.describeTable('Comentarios')
  if (!colunas.UsuarioId) {
    await queryInterface.addColumn('Comentarios', 'UsuarioId', {
      type: DataTypes.INTEGER,
      allowNull: true,
    })
  }
}
