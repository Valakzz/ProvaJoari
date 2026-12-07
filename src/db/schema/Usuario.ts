import { DataTypes } from 'sequelize'
import { sequelize } from '../database'

// Model: descreve a tabela "Usuarios" (o Sequelize cria id, createdAt e updatedAt sozinho)
export const Usuario = sequelize.define('Usuario', {
  nome: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  // NUNCA guardamos a senha como o usuário digitou: aqui fica só o hash gerado pelo bcrypt
  senha: { type: DataTypes.STRING, allowNull: false },
})
