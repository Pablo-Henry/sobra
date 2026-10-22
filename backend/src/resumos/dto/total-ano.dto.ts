import { ApiProperty } from '@nestjs/swagger';

// Espelha o schema TotalAno do openapi.yaml
export class TotalAnoDto {
  @ApiProperty({ example: 2026, type: 'integer' })
  ano: number;

  @ApiProperty({ example: 6000000, type: 'integer' })
  entradas: number;

  @ApiProperty({ example: 4800000, type: 'integer' })
  saidas: number;

  @ApiProperty({ example: 1200000, type: 'integer' })
  sobra: number;
}
