import { DataTypes } from 'sequelize'
import { sequelize } from './database.ts'
import { Filme } from './Filme.ts'

// Model: tabela "Comentarios" (createdAt é usado como a data do comentário)
// O "nome" agora vem do usuário logado (do token JWT), não de um campo do formulário
export const Comentario = sequelize.define('Comentario', {
  nome: { type: DataTypes.STRING, allowNull: false },
  texto: { type: DataTypes.TEXT, allowNull: false },
})

// Model: tabela "Usuarios" (quem pode entrar no site e escrever comentários)
export const Usuario = sequelize.define('Usuario', {
  nome: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  // NUNCA guardamos a senha como o usuário digitou: aqui fica só o hash gerado pelo bcrypt
  senha: { type: DataTypes.STRING, allowNull: false },
})

// Associação: 1 filme tem N comentários.
// O Sequelize cria sozinho a coluna FilmeId na tabela Comentarios.
Filme.hasMany(Comentario)
Comentario.belongsTo(Filme)

// Associação: 1 usuário escreve N comentários (coluna UsuarioId).
// É ela que diz quem é o dono do comentário e, portanto, quem pode editá-lo.
Usuario.hasMany(Comentario)
Comentario.belongsTo(Usuario)
