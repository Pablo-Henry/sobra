import { ApiProperty } from '@nestjs/swagger';

// Espelha o schema TotalMes do openapi.yaml
export class TotalMesDto {
  @ApiProperty({ example: 1, type: 'integer' })
  mes: number;

  @ApiProperty({ example: 500000, type: 'integer' })
  entradas: number;

  @ApiProperty({ example: 410000, type: 'integer' })
  saidas: number;

  @ApiProperty({ example: 90000, type: 'integer' })
  sobra: number;

  @ApiProperty({ example: 150000, description: 'Valor registrado manualmente pelo usuário neste mês', type: 'integer' })
  valorGuardadoEmCentavos: number;
}
