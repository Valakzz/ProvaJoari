import { createContext, useContext, useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import type { Filme, Usuario } from './types'

// ---------- Usuário logado ----------

interface DadosDoLogin {
  usuario: Usuario | null // quem está logado (null = ninguém)
  carregando: boolean // true enquanto pergunta para a API
  setUsuario: (usuario: Usuario | null) => void
}

const LoginContext = createContext<DadosDoLogin>({ usuario: null, carregando: true, setUsuario: () => {} })

// Envolve o app inteiro (main.tsx) e guarda quem está logado, para todas as páginas.
// O token fica num cookie httpOnly que o JavaScript NÃO consegue ler; por isso,
// ao abrir o site, perguntamos para a API quem está logado (GET /api/eu).
export function LoginProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    fetch('/api/eu')
      .then((res) => res.json())
      .then(setUsuario)
      .finally(() => setCarregando(false))
  }, [])

  return <LoginContext.Provider value={{ usuario, carregando, setUsuario }}>{children}</LoginContext.Provider>
}

// Hook para qualquer componente saber quem está logado
export function useUsuario() {
  return useContext(LoginContext)
}

// Página RESTRITA: sem login, manda para o /login; depois de entrar, o usuário volta para cá
export function SoComLogin({ children }: { children: ReactNode }) {
  const { usuario, carregando } = useUsuario()
  const location = useLocation()

  if (carregando) return <p>Carregando...</p>
  if (!usuario) {
    const erro = encodeURIComponent('Faça login para continuar')
    return <Navigate to={`/login?erro=${erro}&voltar=${encodeURIComponent(location.pathname)}`} replace />
  }
  return children
}

// Só aceita endereços do próprio site ("/filmes/1"), nunca de outro ("https://..." ou "//site")
export function enderecoSeguro(voltar: string | null) {
  const texto = voltar ?? ''
  return texto.startsWith('/') && !texto.startsWith('//') ? texto : '/'
}

// ---------- Componentes ----------

// Barra do topo, usada em todas as páginas
// O NavLink coloca a classe "active" no link da página atual
// Mostra "Entrar / Criar conta" ou "Olá, fulano / Sair"; o link de cadastrar só aparece com login
export function Topo() {
  const { usuario, setUsuario } = useUsuario()
  const navigate = useNavigate()

  // Sair: a API apaga o cookie com o token
  async function sair() {
    await fetch('/api/logout', { method: 'POST' })
    setUsuario(null)
    navigate('/')
  }

  return (
    <header className="topo">
      <Link to="/" className="logo">🎬 Filmes Nacionais</Link>
      <nav className="pilula">
        <NavLink to="/" end>📚 Biblioteca</NavLink>
        {usuario && <NavLink to="/cadastrar">➕ Cadastrar filme</NavLink>}
      </nav>
      <div className="usuario">
        {usuario ? (
          <>
            <span>Olá, <strong>{usuario.nome}</strong></span>
            <button className="botao-pequeno" onClick={sair}>Sair</button>
          </>
        ) : (
          <>
            <Link to="/login" className="botao-pequeno">Entrar</Link>
            <Link to="/cadastro" className="botao-pequeno destaque">Criar conta</Link>
          </>
        )}
      </div>
    </header>
  )
}

// Mostra a capa do filme; se não tiver, mostra um fundo colorido com o título
export function Capa({ filme }: { filme: Filme }) {
  if (filme.capa) return <img className="capa" src={filme.capa} alt={filme.titulo} />
  return <div className="capa sem-capa">{filme.titulo}</div>
}

// ---------- Páginas de login ----------

// Entrar (/login)
export function Login() {
  const navigate = useNavigate()
  const { setUsuario } = useUsuario()
  // ?erro=... ou ?ok=... trazem mensagens; ?voltar=... é a página para onde ir depois do login
  const [busca] = useSearchParams()
  const destino = enderecoSeguro(busca.get('voltar'))
  const [erro, setErro] = useState(busca.get('erro'))

  // Envia email e senha para a API. Se estiverem certos, a API grava o token no cookie
  async function entrar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const dados = Object.fromEntries(new FormData(e.currentTarget))

    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados),
    })
    const resposta = await res.json()
    if (!res.ok) return setErro(resposta.erro)

    setUsuario({ id: resposta.id, nome: resposta.nome, email: resposta.email })
    navigate(destino) // volta para a página que pediu o login (ou para a Biblioteca)
  }

  return (
    <main className="app">
      <Topo />
      <section className="caixa-auth">
        <h1 className="titulo-secao">Entrar</h1>
        {erro && <p className="aviso erro">{erro}</p>}
        {busca.get('ok') && <p className="aviso ok">{busca.get('ok')}</p>}
        <form className="formulario uma-coluna" onSubmit={entrar}>
          <label>Email <input name="email" type="email" autoComplete="email" required /></label>
          <label>Senha <input name="senha" type="password" autoComplete="current-password" required /></label>
          <button type="submit">Entrar</button>
        </form>
        <p>Ainda não tem conta? <Link to={`/cadastro?voltar=${encodeURIComponent(destino)}`}>Cadastre-se</Link></p>
      </section>
    </main>
  )
}

// Criar conta (/cadastro)
export function CadastroUsuario() {
  const navigate = useNavigate()
  const [busca] = useSearchParams()
  const destino = enderecoSeguro(busca.get('voltar')) // depois do login, volta para cá
  const [erro, setErro] = useState('')

  // Envia os dados para a API (POST). A API guarda a senha como hash (bcrypt)
  async function cadastrar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const dados = Object.fromEntries(new FormData(e.currentTarget))

    const res = await fetch('/api/usuarios', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados),
    })
    if (!res.ok) return setErro((await res.json()).erro)

    const ok = encodeURIComponent('Cadastro feito! Agora é só entrar')
    navigate(`/login?ok=${ok}&voltar=${encodeURIComponent(destino)}`)
  }

  return (
    <main className="app">
      <Topo />
      <section className="caixa-auth">
        <h1 className="titulo-secao">Criar conta</h1>
        {erro && <p className="aviso erro">{erro}</p>}
        <form className="formulario uma-coluna" onSubmit={cadastrar}>
          <label>Nome <input name="nome" autoComplete="name" required /></label>
          <label>Email <input name="email" type="email" autoComplete="email" required /></label>
          <label>Senha <input name="senha" type="password" minLength={6} autoComplete="new-password" required /></label>
          <button type="submit">Cadastrar</button>
        </form>
        <p>Já tem conta? <Link to={`/login?voltar=${encodeURIComponent(destino)}`}>Entrar</Link></p>
      </section>
    </main>
  )
}
