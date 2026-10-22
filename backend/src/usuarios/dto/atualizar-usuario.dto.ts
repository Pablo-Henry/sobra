import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsDateString, IsInt, IsOptional, Matches, Max, Min } from 'class-validator';
import { MENSAGENS_CAMPO } from '../../comum/mensagens';
import { REGEX_NOME } from '../../comum/validadores/regras';
import { limparEspacos, somenteDigitos } from '../../comum/utilitarios/transformacoes';

// Nunca declara email nem cpf: o forbidNonWhitelisted global recusa esses campos
export class AtualizarUsuarioDto {
  @ApiPropertyOptional({
    example: 'Maria Souza Lima',
    description: 'Só letras e espaços',
    minLength: 3,
    maxLength: 100,
    pattern: REGEX_NOME.source,
  })
  @IsOptional()
  @Transform(({ value }) => limparEspacos(value))
  @Matches(REGEX_NOME, { message: MENSAGENS_CAMPO.nome })
  nome?: string;

  @ApiPropertyOptional({ example: '1998-04-15', description: 'Idade entre 16 e 120 anos', format: 'date' })
  @IsOptional()
  @IsDateString({ strict: true }, { message: MENSAGENS_CAMPO.dataNascimento })
  dataNascimento?: string;

  @ApiPropertyOptional({ example: '1133334444', description: 'Só dígitos, com DDD', pattern: '^\\d{10,11}$' })
  @IsOptional()
  @Transform(({ value }) => somenteDigitos(value))
  telefone?: string;

  @ApiPropertyOptional({
    example: 650000,
    description: 'Salário em centavos',
    type: 'integer',
    minimum: 1,
    maximum: 100000000,
  })
  @IsOptional()
  @IsInt({ message: MENSAGENS_CAMPO.valorPositivo })
  @Min(1, { message: MENSAGENS_CAMPO.valorPositivo })
  @Max(100000000, { message: MENSAGENS_CAMPO.valorPositivo })
  salarioEmCentavos?: number;
}
