import { ApiProperty } from '@nestjs/swagger';
import type { SituacaoSobra } from '../calculos-resumo';

// Espelha o schema ResumoMensal do openapi.yaml
export class ResumoMensalDto {
  @ApiProperty({ example: 10 })
  mes: number;

  @ApiProperty({ example: 2026 })
  ano: number;

  @ApiProperty({ example: 520000 })
  totalEntradas: number;

  @ApiProperty({ example: 381000 })
  totalSaidas: number;

  @ApiProperty({ example: 139000 })
  sobra: number;

  @ApiProperty({ example: 500000 })
  salario: number;

  @ApiProperty({ example: 150000, description: '30% do salário' })
  valorSugerido: number;

  @ApiProperty({ example: 27.8, description: 'sobra ÷ salário × 100, com 1 casa decimal' })
  percentualGuardado: number;

  @ApiProperty({ enum: ['NEGATIVA', 'ABAIXO_DA_META', 'META_ATINGIDA'] })
  situacao: SituacaoSobra;
}
