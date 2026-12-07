'use client'

import { useState } from 'react'
import { cadastrarFilme, salvarFilme } from '@/actions/filmes'
import type { Filme } from '@/types'

interface Props {
  filme?: Filme // na edição vem preenchido; no cadastro fica vazio
  textoBotao: string
}

// Formulário usado nas páginas de cadastro e de edição
// É um Client Component ('use client') por causa do useState da prévia da capa
export default function FormFilme({ filme, textoBotao }: Props) {
  const [capa, setCapa] = useState(filme?.capa ?? '') // para mostrar a prévia da capa

  // Se veio um filme, estamos editando (salvarFilme); se não, cadastrando (cadastrarFilme)
  const acao = filme ? salvarFilme : cadastrarFilme

  return (
    <form className="formulario" action={acao}>
      {/* Campo escondido: na edição, envia o id do filme junto com os outros campos */}
      {filme && <input type="hidden" name="id" value={filme.id} />}
      <input name="titulo" placeholder="Título" defaultValue={filme?.titulo} required />
      <input name="ano" type="number" placeholder="Ano" defaultValue={filme?.ano} />
      <input name="nota" type="number" step="0.1" min="0" max="10" placeholder="Nota" defaultValue={filme?.nota} />
      <div className="campo-capa">
        <input
          name="capa"
          placeholder="Capa: https://... ou /media/arquivo.jpg"
          value={capa}
          onChange={(e) => setCapa(e.target.value)}
        />
        {capa && <img className="previa-capa" src={capa} alt="Prévia da capa" />}
      </div>
      <textarea name="sinopse" placeholder="Sinopse" defaultValue={filme?.sinopse} />
      <button type="submit">{textoBotao}</button>
    </form>
  )
}
