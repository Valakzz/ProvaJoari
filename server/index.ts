import express from 'express'
import { migrar } from '../src/db/migrations/migrar'
import { api } from './api'

// Servidor Express (a API que vinha do projeto react-sequelize).
// Roda ao lado do Next, na porta 3001, usando os MESMOS models e o MESMO database.sqlite.
const app = express()
app.use(express.json()) // permite ler o corpo JSON das requisições POST e PUT
app.use('/api', api) // todas as rotas de api.ts ficam em /api/...

async function iniciar() {
  await migrar() // cria as tabelas e os filmes de exemplo, se precisar
  app.listen(3001, () => console.log('API rodando em http://localhost:3001'))
}

iniciar()
