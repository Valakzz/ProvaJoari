import { migrar } from '../src/db/migrations/migrar'

// Prepara o banco antes de subir o Next e a API (usado pelo "npm run dev").
// Assim os dois servidores não tentam criar as tabelas e os filmes de exemplo ao mesmo tempo.
migrar().catch(() => process.exit(1))
