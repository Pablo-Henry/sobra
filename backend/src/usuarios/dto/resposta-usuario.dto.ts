import { ApiProperty } from '@nestjs/swagger';

// Espelha o schema Usuario do openapi.yaml (sem o hash da senha)
export class RespostaUsuarioDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Maria Souza' })
  nome: string;

  @ApiProperty({ example: '1998-04-15', format: 'date' })
  dataNascimento: string;

  @ApiProperty({ example: 28, description: 'Calculada a partir da data de nascimento', type: 'integer' })
  idade: number;

  @ApiProperty({ example: 'maria@exemplo.com' })
  email: string;

  @ApiProperty({ example: '11912345678' })
  telefone: string;

  @ApiProperty({ example: '52998224725' })
  cpf: string;

  @ApiProperty({ example: 500000, type: 'integer' })
  salarioEmCentavos: number;

  @ApiProperty({ example: '2026-10-21T14:00:00.000Z', format: 'date-time' })
  criadoEm: string;
}
