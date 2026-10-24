import { ApiProperty } from '@nestjs/swagger';
import { TotalMesDto } from './total-mes.dto';

// O total do ano não tem campo "mes" (diferente de TotalMes)
class TotalDoAnoDto {
  @ApiProperty({ example: 6000000, type: 'integer' })
  entradas: number;

  @ApiProperty({ example: 4700000, type: 'integer' })
  saidas: number;

  @ApiProperty({ example: 1300000, type: 'integer' })
  sobra: number;

  @ApiProperty({
    example: 1500000,
    description: 'Soma do que o usuário registrou manualmente como guardado em cada mês do ano',
    type: 'integer',
  })
  valorGuardadoEmCentavos: number;
}

// Espelha o schema ResumoAnual do openapi.yaml
export class ResumoAnualDto {
  @ApiProperty({ example: 2026, type: 'integer' })
  ano: number;

  @ApiProperty({ type: [TotalMesDto] })
  meses: TotalMesDto[];

  @ApiProperty({ type: TotalDoAnoDto })
  total: TotalDoAnoDto;
}
