import path from 'node:path'
import { Sequelize } from 'sequelize'
import sqlite3 from 'sqlite3'

// Conexão com o banco SQLite: os dados ficam no arquivo database.sqlite, na raiz do projeto.
// process.cwd() é a pasta onde o `next dev` / `next start` foi rodado (a raiz do projeto).
export const sequelize = new Sequelize({
  dialect: 'sqlite',
  dialectModule: sqlite3, // entrega o driver pronto ao Sequelize
  storage: path.join(process.cwd(), 'database.sqlite'),
  logging: false, // mude para console.log para ver o SQL gerado pelo Sequelize
})
