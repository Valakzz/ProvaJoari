import { DataTypes } from 'sequelize'
import { sequelize } from '../database'

// Migration: acrescenta a coluna "assistido" em bancos criados antes dela existir.
// (o sync() não adiciona colunas em uma tabela que já existe)
export async function adicionarColunaAssistido() {
  const queryInterface = sequelize.getQueryInterface()
  const colunas = await queryInterface.describeTable('Filmes')
  if (!colunas.assistido) {
    await queryInterface.addColumn('Filmes', 'assistido', {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    })
  }
}
