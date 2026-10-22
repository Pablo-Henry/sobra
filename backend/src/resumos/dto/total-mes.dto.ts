import { ApiProperty } from '@nestjs/swagger';

// Espelha o schema TotalMes do openapi.yaml
export class TotalMesDto {
  @ApiProperty({ example: 1 })
  mes: number;

  @ApiProperty({ example: 500000 })
  entradas: number;

  @ApiProperty({ example: 410000 })
  saidas: number;

  @ApiProperty({ example: 90000 })
  sobra: number;
}
