import { Categoria } from '../generated/prisma/client';

export interface RespostaCategoria {
  id: string;
  nome: string;
  tipo: string;
  icone: string;
  padrao: boolean;
}

// Categoria padrão do sistema não tem dono (usuarioId nulo)
export function mapearCategoria(categoria: Categoria): RespostaCategoria {
  let padrao = false;
  if (categoria.usuarioId === null) {
    padrao = true;
  }
  return {
    id: categoria.id,
    nome: categoria.nome,
    tipo: categoria.tipo,
    icone: categoria.icone,
    padrao: padrao,
  };
}
