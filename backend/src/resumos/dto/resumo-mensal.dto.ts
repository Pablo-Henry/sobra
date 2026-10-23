import { ApiProperty } from '@nestjs/swagger';
import type { SituacaoSobra } from '../calculos-resumo';

// Espelha o schema ResumoMensal do openapi.yaml
export class ResumoMensalDto {
  @ApiProperty({ example: 10, type: 'integer' })
  mes: number;

  @ApiProperty({ example: 2026, type: 'integer' })
  ano: number;

  @ApiProperty({ example: 520000, type: 'integer' })
  totalEntradas: number;

  @ApiProperty({ example: 381000, type: 'integer' })
  totalSaidas: number;

  @ApiProperty({ example: 139000, type: 'integer' })
  sobra: number;

  @ApiProperty({ example: 500000, type: 'integer' })
  salario: number;

  @ApiProperty({ example: 150000, description: '30% do salário', type: 'integer' })
  valorSugerido: number;

  @ApiProperty({ example: 27.8, description: 'sobra ÷ salário × 100, com 1 casa decimal' })
  percentualGuardado: number;

  @ApiProperty({ enum: ['NEGATIVA', 'ABAIXO_DA_META', 'META_ATINGIDA'] })
  situacao: SituacaoSobra;

  @ApiProperty({ example: 150000, description: 'Valor registrado manualmente pelo usuário neste mês', type: 'integer' })
  valorGuardadoEmCentavos: number;

  @ApiProperty({ example: 30, description: 'valorGuardadoEmCentavos ÷ salário × 100, com 1 casa decimal' })
  percentualGuardadoManual: number;

  @ApiProperty({ enum: ['NEGATIVA', 'ABAIXO_DA_META', 'META_ATINGIDA'] })
  situacaoGuardado: SituacaoSobra;
}
