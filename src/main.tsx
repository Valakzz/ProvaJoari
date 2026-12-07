import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { CadastroUsuario, Login, LoginProvider, SoComLogin } from './components'
import ListaFilmes from './pages/ListaFilmes'
import DetalheFilme from './pages/DetalheFilme'
import CadastroFilme from './pages/CadastroFilme'
import EditarFilme from './pages/EditarFilme'
import './index.css'

// Páginas: a lista (/), o detalhe (/filmes/1), a edição (/filmes/1/editar) e o cadastro (/cadastrar)
// Login (/login) e criar conta (/cadastro)
// As páginas dentro de <SoComLogin> são RESTRITAS: sem login, vão para o /login
createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <LoginProvider>
      <Routes>
        <Route path="/" element={<ListaFilmes />} />
        <Route path="/filmes/:id" element={<DetalheFilme />} />
        <Route path="/filmes/:id/editar" element={<SoComLogin><EditarFilme /></SoComLogin>} />
        <Route path="/cadastrar" element={<SoComLogin><CadastroFilme /></SoComLogin>} />
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<CadastroUsuario />} />
      </Routes>
    </LoginProvider>
  </BrowserRouter>,
)
