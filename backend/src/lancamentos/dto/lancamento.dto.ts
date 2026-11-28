import { ApiProperty } from '@nestjs/swagger';
import { CategoriaDto } from '../../categorias/dto/categoria.dto';
import { TipoLancamento } from '../../generated/prisma/client';

// Espelha o schema Lancamento do openapi.yaml
export class LancamentoDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ enum: TipoLancamento, example: 'SAIDA' })
  tipo: string;

  @ApiProperty({ example: 'Mercado do mês' })
  descricao: string;

  @ApiProperty({ example: 45890, type: 'integer' })
  valorEmCentavos: number;

  @ApiProperty({ example: 11, type: 'integer' })
  mes: number;

  @ApiProperty({ example: 2026, type: 'integer' })
  ano: number;

  @ApiProperty({ example: '2026-11-21', format: 'date', nullable: true, type: String })
  data: string | null;

  @ApiProperty({ type: CategoriaDto })
  categoria: CategoriaDto;

  @ApiProperty({ example: '2026-10-21T14:00:00.000Z', format: 'date-time' })
  criadoEm: string;

  @ApiProperty({ example: '2026-10-21T14:00:00.000Z', format: 'date-time' })
  atualizadoEm: string;
}
