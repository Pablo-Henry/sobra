import { Usuario } from '../generated/prisma/client';
import { calcularIdade, paraDataIso } from '../comum/utilitarios/datas';

export interface RespostaUsuario {
  id: string;
  nome: string;
  dataNascimento: string;
  idade: number;
  email: string;
  telefone: string;
  cpf: string;
  salarioEmCentavos: number;
  criadoEm: string;
}

// Monta a resposta do usuário sem nunca incluir o hash da senha
export function mapearUsuario(usuario: Usuario): RespostaUsuario {
  return {
    id: usuario.id,
    nome: usuario.nome,
    dataNascimento: paraDataIso(usuario.dataNascimento),
    idade: calcularIdade(usuario.dataNascimento, new Date()),
    email: usuario.email,
    telefone: usuario.telefone,
    cpf: usuario.cpf,
    salarioEmCentavos: usuario.salarioEmCentavos,
    criadoEm: usuario.criadoEm.toISOString(),
  };
}
