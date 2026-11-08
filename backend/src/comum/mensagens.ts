export type CodigoErro =
  | 'VALIDACAO_FALHOU'
  | 'CONTEUDO_NAO_PERMITIDO'
  | 'CREDENCIAIS_INVALIDAS'
  | 'SESSAO_EXPIRADA'
  | 'NAO_ENCONTRADO'
  | 'EMAIL_JA_CADASTRADO'
  | 'CPF_JA_CADASTRADO'
  | 'CATEGORIA_JA_EXISTE'
  | 'CATEGORIA_EM_USO'
  | 'MUITAS_TENTATIVAS'
  | 'ERRO_INTERNO';

// Lista dos códigos de erro, usada no Swagger para documentar o enum de ErroDto
export const CODIGOS_ERRO: CodigoErro[] = [
  'VALIDACAO_FALHOU',
  'CONTEUDO_NAO_PERMITIDO',
  'CREDENCIAIS_INVALIDAS',
  'SESSAO_EXPIRADA',
  'NAO_ENCONTRADO',
  'EMAIL_JA_CADASTRADO',
  'CPF_JA_CADASTRADO',
  'CATEGORIA_JA_EXISTE',
  'CATEGORIA_EM_USO',
  'MUITAS_TENTATIVAS',
  'ERRO_INTERNO',
];

export const MENSAGENS_ERRO: Record<CodigoErro, string> = {
  VALIDACAO_FALHOU: 'Alguns campos estão inválidos. Confira e tente de novo.',
  CONTEUDO_NAO_PERMITIDO: 'O texto contém caracteres não permitidos.',
  CREDENCIAIS_INVALIDAS: 'E-mail ou senha inválidos.',
  SESSAO_EXPIRADA: 'Sua sessão expirou. Entre novamente.',
  NAO_ENCONTRADO: 'Não encontramos este registro. Ele pode ter sido excluído.',
  EMAIL_JA_CADASTRADO: 'Este e-mail já está cadastrado. Tente entrar na sua conta.',
  CPF_JA_CADASTRADO: 'Este CPF já está cadastrado.',
  CATEGORIA_JA_EXISTE: 'Você já tem uma categoria com este nome.',
  CATEGORIA_EM_USO: 'Esta categoria tem lançamentos. Mova ou exclua os lançamentos antes.',
  MUITAS_TENTATIVAS: 'Muitas tentativas. Aguarde 1 minuto e tente novamente.',
  ERRO_INTERNO: 'Algo deu errado do nosso lado. Tente novamente em instantes.',
};

export const MENSAGENS_CAMPO = {
  obrigatorio: 'Preencha este campo.',
  nome: 'Use apenas letras e espaços (de 3 a 100 caracteres).',
  dataNascimento: 'Informe uma data válida. Você precisa ter entre 16 e 120 anos.',
  email: 'Informe um e-mail válido, como nome@exemplo.com.',
  senha: 'A senha deve ter de 8 a 16 caracteres, com pelo menos 1 letra, 1 número e 1 caractere especial.',
  telefone: 'Informe um telefone com DDD (10 ou 11 dígitos).',
  cpf: 'CPF inválido. Confira os números digitados.',
  valorPositivo: 'Informe um valor maior que zero.',
  descricao: 'Use de 2 a 100 caracteres, sem símbolos como < > { }.',
  dataLancamento: 'Escolha uma data entre 01/01/2000 e 31/12 do próximo ano.',
  categoria: 'Escolha uma categoria.',
  categoriaOutroTipo: 'Esta categoria não pertence a este tipo de lançamento.',
  nomeCategoria: 'Use de 2 a 40 caracteres, sem símbolos como < > { }.',
  nomeMeta: 'Dê um nome à meta (de 2 a 60 caracteres).',
  prazoMeta: 'O prazo precisa ser uma data futura.',
  tipo: 'Escolha entrada ou saída.',
  nenhumCampoInformado: 'Informe pelo menos um campo para atualizar.',
  mes: 'Informe um mês entre 1 e 12.',
  ano: 'Informe um ano válido, a partir de 2000.',
  pagina: 'Informe uma página válida, a partir de 1.',
  quantidadeAnos: 'Informe uma quantidade válida, de 1 a 5.',
  valorGuardado: 'Informe um valor de 0 a 1.000.000.000.',
  valorAcimaDaSobra: 'Esse valor é maior do que a sobra disponível no mês.',
  valorAcimaDoAcumulado: 'Esse valor é maior do que o valor guardado na meta.',
};
