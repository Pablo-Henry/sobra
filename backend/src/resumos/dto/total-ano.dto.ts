import { ApiProperty } from '@nestjs/swagger';

// Espelha o schema TotalAno do openapi.yaml
export class TotalAnoDto {
  @ApiProperty({ example: 2026 })
  ano: number;

  @ApiProperty({ example: 6000000 })
  entradas: number;

  @ApiProperty({ example: 4800000 })
  saidas: number;

  @ApiProperty({ example: 1200000 })
  sobra: number;
}
