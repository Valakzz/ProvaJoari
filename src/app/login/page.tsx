import Link from 'next/link'
import { entrar } from '@/actions/auth'
import { enderecoSeguro } from '@/lib/sessao'

interface Props {
  // ?erro=... ou ?ok=... trazem mensagens; ?voltar=... é a página para onde ir depois do login
  searchParams: Promise<{ erro?: string; ok?: string; voltar?: string }>
}

// Login (/login)
export default async function Login({ searchParams }: Props) {
  const { erro, ok, voltar } = await searchParams
  const destino = enderecoSeguro(voltar)

  return (
    <section className="caixa-auth">
      <h1 className="titulo-secao">Entrar</h1>
      {erro && <p className="aviso erro">{erro}</p>}
      {ok && <p className="aviso ok">{ok}</p>}
      <form action={entrar} className="formulario uma-coluna">
        {/* Campo escondido: diz para a action aonde ir depois de entrar */}
        <input type="hidden" name="voltar" value={destino} />
        <label>Email <input name="email" type="email" autoComplete="email" required /></label>
        <label>Senha <input name="senha" type="password" autoComplete="current-password" required /></label>
        <button type="submit">Entrar</button>
      </form>
      <p>Ainda não tem conta? <Link href={`/cadastro?voltar=${encodeURIComponent(destino)}`}>Cadastre-se</Link></p>
    </section>
  )
}
