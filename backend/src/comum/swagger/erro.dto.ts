import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CODIGOS_ERRO } from '../mensagens';

// Representa um item de erros[] de campo, usado só nos erros de validação
export class ErroDeCampoDto {
  @ApiProperty({ example: 'cpf' })
  campo: string;

  @ApiProperty({ example: 'CPF inválido. Confira os números digitados.' })
  mensagem: string;
}

// Espelha o schema Erro do openapi.yaml, devolvido pelo FiltroExcecoes
export class ErroDto {
  @ApiProperty({ example: 400, type: 'integer' })
  statusCode: number;

  @ApiProperty({ enum: CODIGOS_ERRO, example: 'VALIDACAO_FALHOU' })
  codigo: string;

  @ApiProperty({ example: 'Alguns campos estão inválidos. Confira e tente de novo.' })
  mensagem: string;

  @ApiPropertyOptional({ type: [ErroDeCampoDto], description: 'Só aparece em erros de validação' })
  erros?: ErroDeCampoDto[];

  @ApiProperty({ example: '/api/auth/cadastro' })
  caminho: string;

  @ApiProperty({ example: '2026-10-21T14:00:00.000Z', format: 'date-time' })
  dataHora: string;
}
