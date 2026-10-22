import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsDateString, IsInt, IsNotEmpty, Matches, Max, MaxLength, Min } from 'class-validator';
import { MENSAGENS_CAMPO } from '../../comum/mensagens';
import { REGEX_EMAIL, REGEX_NOME, REGEX_SENHA } from '../../comum/validadores/regras';
import { CpfValido } from '../../comum/decorators/cpf-valido.decorator';
import { limparEspacos, somenteDigitos } from '../../comum/utilitarios/transformacoes';

export class CadastroDto {
  @ApiProperty({
    example: 'Maria Souza',
    description: 'Só letras (com acento) e espaços',
    minLength: 3,
    maxLength: 100,
    pattern: REGEX_NOME.source,
  })
  @Transform(({ value }) => limparEspacos(value))
  @Matches(REGEX_NOME, { message: MENSAGENS_CAMPO.nome })
  nome: string;

  @ApiProperty({ example: '1998-04-15', description: 'Idade entre 16 e 120 anos', format: 'date' })
  @IsDateString({ strict: true }, { message: MENSAGENS_CAMPO.dataNascimento })
  dataNascimento: string;

  @ApiProperty({
    example: 'maria@exemplo.com',
    format: 'email',
    maxLength: 150,
    pattern: REGEX_EMAIL.source,
  })
  @Transform(({ value }) => {
    if (typeof value !== 'string') { return value; }
    return value.trim().toLowerCase();
  })
  @Matches(REGEX_EMAIL, { message: MENSAGENS_CAMPO.email })
  @MaxLength(150, { message: MENSAGENS_CAMPO.email })
  email: string;

  @ApiProperty({
    example: 'Sobra@2026',
    description: '8 a 16 caracteres, com pelo menos 1 letra, 1 número e 1 caractere especial, sem espaços',
    minLength: 8,
    maxLength: 16,
    pattern: REGEX_SENHA.source,
  })
  @Matches(REGEX_SENHA, { message: MENSAGENS_CAMPO.senha })
  senha: string;

  @ApiProperty({
    example: '11912345678',
    description: 'Só dígitos, com DDD (10 para fixo, 11 para celular)',
    pattern: '^\\d{10,11}$',
  })
  @Transform(({ value }) => somenteDigitos(value))
  @IsNotEmpty({ message: MENSAGENS_CAMPO.telefone })
  telefone: string;

  @ApiProperty({
    example: '52998224725',
    description: 'Só dígitos, com dígitos verificadores válidos',
    pattern: '^\\d{11}$',
  })
  @Transform(({ value }) => somenteDigitos(value))
  @CpfValido({ message: MENSAGENS_CAMPO.cpf })
  cpf: string;

  @ApiProperty({
    example: 500000,
    description: 'Salário em centavos',
    type: 'integer',
    minimum: 1,
    maximum: 100000000,
  })
  @IsInt({ message: MENSAGENS_CAMPO.valorPositivo })
  @Min(1, { message: MENSAGENS_CAMPO.valorPositivo })
  @Max(100000000, { message: MENSAGENS_CAMPO.valorPositivo })
  salarioEmCentavos: number;
}
