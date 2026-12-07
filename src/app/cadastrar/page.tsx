import FormFilme from '@/components/FormFilme'
import { exigirLogin } from '@/lib/sessao'


// Cadastro de filme (/cadastrar): página RESTRITA, só abre com login
export default async function CadastroFilme() {
  if(await exigirLogin('/cadastrar') ){
    
     return (
    <>
      <h1 className="titulo-secao">Cadastrar filme</h1>
      <FormFilme textoBotao="Cadastrar" />
    </>
  )
    
  }// sem token válido, vai para o login

 
}
