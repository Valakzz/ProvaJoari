import type { Filme } from '@/types'

interface Props {
  filme: Filme
}

// Mostra a capa do filme; se não tiver, mostra um fundo colorido com o título
// (usa <img> comum porque a capa pode ser qualquer URL da internet)
export default function Capa({ filme }: Props) {
  if (filme.capa) return <img className="capa" src={filme.capa} alt={filme.titulo} />
  return <div className="capa sem-capa">{filme.titulo}</div>
}
