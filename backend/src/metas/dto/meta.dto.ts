import { ApiProperty } from '@nestjs/swagger';

// Espelha o schema Meta do openapi.yaml
export class MetaDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Viagem para o Nordeste' })
  nome: string;

  @ApiProperty({ example: 500000, type: 'integer' })
  valorAlvoEmCentavos: number;

  @ApiProperty({ example: '2027-07-01', nullable: true, type: String, format: 'date' })
  prazo: string | null;

  @ApiProperty({
    example: 360000,
    description: 'Soma das sobras positivas desde o mês de criação',
    type: 'integer',
  })
  valorAcumuladoEmCentavos: number;

  @ApiProperty({ example: 72, minimum: 0, maximum: 100 })
  progresso: number;

  @ApiProperty({ example: false })
  atingida: boolean;

  @ApiProperty({ format: 'date-time' })
  criadoEm: string;
}

// Resposta do aporte: igual à Meta, mas avisa o front se a meta acabou de ser atingida agora
export class AporteMetaRespostaDto extends MetaDto {
  @ApiProperty({
    example: true,
    description: 'true quando este aporte foi o que fez a meta chegar a 100% (estava abaixo antes)',
  })
  atingidaAgora: boolean;
}
