// Todas as mensagens de erro, validação e sucesso do front.
// Os mesmos textos existem em backend/src/comum/mensagens.ts (seção 10 da especificação).

export const MENSAGENS = {
  campos: {
    obrigatorio: 'Preencha este campo.',
    nome: 'Use apenas letras e espaços (de 3 a 100 caracteres).',
    dataNascimento: 'Informe uma data válida. Você precisa ter entre 16 e 120 anos.',
    email: 'Informe um e-mail válido, como nome@exemplo.com.',
    senha: 'A senha deve ter de 8 a 16 caracteres, com pelo menos 1 letra, 1 número e 1 caractere especial.',
    confirmacaoSenha: 'As senhas não são iguais.',
    telefone: 'Informe um telefone com DDD (10 ou 11 dígitos).',
    cpf: 'CPF inválido. Confira os números digitados.',
    salario: 'Informe um valor maior que zero.',
    descricao: 'Use de 2 a 100 caracteres, sem símbolos como < > { }.',
    valor: 'Informe um valor maior que zero.',
    dataLancamento: 'Escolha uma data entre 01/01/2000 e 31/12 do próximo ano.',
    categoria: 'Escolha uma categoria.',
    categoriaOutroTipo: 'Esta categoria não pertence a este tipo de lançamento.',
    nomeMeta: 'Dê um nome à meta (de 2 a 60 caracteres).',
    prazoMeta: 'O prazo precisa ser uma data futura.',
    nomeCategoria: 'Use de 2 a 40 caracteres, sem símbolos como < > { }.',
  },
  erros: {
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
    SEM_CONEXAO: 'Não foi possível conectar ao servidor. Verifique sua internet.',
  },
  sucesso: {
    cadastro: 'Conta criada! Bem-vindo(a), {primeiroNome}.',
    login: 'Que bom te ver, {primeiroNome}!',
    sair: 'Você saiu da sua conta.',
    criarEntrada: 'Entrada de {valor} registrada.',
    criarSaida: 'Saída de {valor} registrada. Total de saídas do mês: {totalSaidas}.',
    editarLancamento: 'Lançamento atualizado.',
    excluirLancamento: 'Lançamento excluído.',
    atualizarPerfil: 'Dados atualizados.',
    alterarSalario: 'Salário atualizado. Sua sugestão de guardar agora é {valor30}.',
    salvarMeta: 'Meta "{nome}" salva. Bora guardar!',
    metaAtingida: 'Parabéns! Você atingiu a meta "{nome}".',
    removerMeta: 'Meta removida.',
    guardarValorMeta: 'Valor guardado! Você já tem {valor} guardado para esta meta.',
    registrarValorGuardado: 'Valor guardado atualizado: {valor} este mês.',
    metaDe30AtingidaManual: 'Parabéns! Você bateu os 30% guardados este mês, com {valor}.',
    criarCategoria: 'Categoria "{nome}" criada.',
    excluirCategoria: 'Categoria excluída.',
  },
  alertas: {
    sobraNegativa: 'Atenção: neste mês você gastou {valor} a mais do que ganhou.',
    sobraAbaixoDaMeta: 'Faltam {valor} para você guardar os 30% deste mês.',
  },
  incentivos: {
    metaDe30Atingida: 'Parabéns! Você já guardou {valor} este mês — mais que os 30% sugeridos.',
  },
  sugestoes: {
    guardarPorMesMeta: 'Guarde {valor}/mês para atingir a meta até {prazo}.',
    guardarRestanteMeta: 'Guarde {valor} até {prazo} para fechar a meta.',
  },
  confirmacoes: {
    tituloGuardarValorMeta: 'Guardar valor na meta?',
    mensagemGuardarValorMeta: 'Você está guardando {valor} para "{nomeMeta}".',
    tituloAtualizarValorGuardado: 'Atualizar valor guardado?',
    mensagemAtualizarValorGuardado: 'Você guardou {valor} este mês.',
    tituloRetirarValorMeta: 'Retirar valor da meta?',
    mensagemRetirarValorMeta: 'Você está retirando {valor} de "{nomeMeta}".',
  },
};

// Troca {chave} pelo valor correspondente no texto do modelo.
export function formatarMensagem(modelo: string, valores: Record<string, string>): string {
  let resultado = modelo;
  for (const chave of Object.keys(valores)) {
    resultado = resultado.replaceAll(`{${chave}}`, valores[chave]);
  }
  return resultado;
}
