import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, Max, Min } from 'class-validator';
import { MENSAGENS_CAMPO } from '../../comum/mensagens';
import { TipoLancamento } from '../../generated/prisma/client';

export class FiltroLancamentosDto {
  @ApiProperty({ enum: TipoLancamento, example: 'SAIDA' })
  @IsEnum(TipoLancamento, { message: MENSAGENS_CAMPO.tipo })
  tipo: TipoLancamento;

  @ApiProperty({ example: 10, description: 'Mês de 1 a 12', type: 'integer', minimum: 1, maximum: 12 })
  @Type(() => Number)
  @IsInt({ message: MENSAGENS_CAMPO.mes })
  @Min(1, { message: MENSAGENS_CAMPO.mes })
  @Max(12, { message: MENSAGENS_CAMPO.mes })
  mes: number;

  @ApiProperty({ example: 2026, description: 'De 2000 até o ano atual + 1', type: 'integer', minimum: 2000 })
  @Type(() => Number)
  @IsInt({ message: MENSAGENS_CAMPO.ano })
  @Min(2000, { message: MENSAGENS_CAMPO.ano })
  ano: number;

  @ApiPropertyOptional({
    example: 1,
    description: 'Página, a partir de 1 (padrão 1)',
    type: 'integer',
    minimum: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: MENSAGENS_CAMPO.pagina })
  @Min(1, { message: MENSAGENS_CAMPO.pagina })
  pagina?: number;
}
