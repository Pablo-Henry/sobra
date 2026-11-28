// Interfaces TypeScript que espelham os schemas de docs/swagger/openapi.yaml.
// Nomes e campos idênticos aos da API.

export type TipoLancamento = 'ENTRADA' | 'SAIDA';

export type SituacaoSobra = 'NEGATIVA' | 'ABAIXO_DA_META' | 'META_ATINGIDA';

export interface Usuario {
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

export interface Categoria {
  id: string;
  nome: string;
  tipo: TipoLancamento;
  icone: string;
  padrao: boolean;
}

export interface Lancamento {
  id: string;
  tipo: TipoLancamento;
  descricao: string;
  valorEmCentavos: number;
  mes: number;
  ano: number;
  data: string | null;
  categoria: Categoria;
  criadoEm: string;
  atualizadoEm: string;
}

export interface PaginaLancamentos {
  itens: Lancamento[];
  pagina: number;
  tamanhoPagina: number;
  totalItens: number;
  totalPaginas: number;
}

export interface ResumoMensal {
  mes: number;
  ano: number;
  totalEntradas: number;
  totalSaidas: number;
  sobra: number;
  salario: number;
  valorSugerido: number;
  percentualGuardado: number;
  situacao: SituacaoSobra;
  // Valor único registrado manualmente pelo usuário neste mês (RN revista: substitui, não soma).
  valorGuardadoEmCentavos: number;
  percentualGuardadoManual: number;
  situacaoGuardado: SituacaoSobra;
}

export interface TotalCategoria {
  categoria: Categoria;
  totalEmCentavos: number;
}

export interface TotalMes {
  mes: number;
  entradas: number;
  saidas: number;
  sobra: number;
}

export interface ResumoAnual {
  ano: number;
  meses: TotalMes[];
  total: {
    entradas: number;
    saidas: number;
    sobra: number;
    // Soma do que o usuário registrou manualmente como guardado em cada mês do ano.
    valorGuardadoEmCentavos: number;
  };
}

export interface TotalAno {
  ano: number;
  entradas: number;
  saidas: number;
  sobra: number;
}

export interface Meta {
  id: string;
  nome: string;
  valorAlvoEmCentavos: number;
  prazo: string | null;
  valorAcumuladoEmCentavos: number;
  progresso: number;
  atingida: boolean;
  criadoEm: string;
}

export interface RespostaAutenticacao {
  tokenAcesso: string;
  expiraEm: number;
  usuario: Usuario;
}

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
  | 'ERRO_INTERNO'
  | 'SEM_CONEXAO';

export interface ErroDeCampo {
  campo: string;
  mensagem: string;
}

export interface ErroApi {
  statusCode: number;
  codigo: CodigoErro;
  mensagem: string;
  erros?: ErroDeCampo[];
  caminho: string;
  dataHora: string;
}

// Corpo enviado em POST /auth/cadastro
export interface CadastroDto {
  nome: string;
  dataNascimento: string;
  email: string;
  senha: string;
  telefone: string;
  cpf: string;
  salarioEmCentavos: number;
}

// Corpo enviado em PATCH /usuarios/eu (ao menos 1 campo)
export interface AtualizarUsuarioDto {
  nome?: string;
  dataNascimento?: string;
  telefone?: string;
  salarioEmCentavos?: number;
}

// Corpo enviado em POST /categorias
export interface CriarCategoriaDto {
  nome: string;
  tipo: TipoLancamento;
  icone: string;
}

// Corpo enviado em POST /lancamentos
export interface CriarLancamentoDto {
  tipo: TipoLancamento;
  descricao: string;
  valorEmCentavos: number;
  mes: number;
  ano: number;
  data?: string;
  categoriaId: string;
}

// Corpo enviado em PATCH /lancamentos/:id (todos os campos opcionais; mes/ano não existem aqui, são imutáveis)
export interface AtualizarLancamentoDto {
  tipo?: TipoLancamento;
  descricao?: string;
  valorEmCentavos?: number;
  data?: string;
  categoriaId?: string;
}

// Corpo enviado em PUT /metas
export interface SalvarMetaDto {
  nome: string;
  valorAlvoEmCentavos: number;
  prazo?: string | null;
}

// Corpo enviado em POST /metas/aporte
export interface AporteMetaDto {
  valorEmCentavos: number;
}

// Resposta de POST /metas/aporte: a Meta atualizada mais o aviso de conquista
export interface AporteMetaResposta extends Meta {
  atingidaAgora: boolean;
}

// Corpo enviado em PUT /resumos/mensal/guardado
export interface RegistrarValorGuardadoDto {
  valorEmCentavos: number;
}
