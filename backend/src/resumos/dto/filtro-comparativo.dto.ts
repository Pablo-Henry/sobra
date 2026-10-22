import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';
import { MENSAGENS_CAMPO } from '../../comum/mensagens';

export class FiltroComparativoDto {
  @ApiPropertyOptional({ example: 3, description: 'Quantidade de anos, de 1 a 5 (padrão 3)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: MENSAGENS_CAMPO.quantidadeAnos })
  @Min(1, { message: MENSAGENS_CAMPO.quantidadeAnos })
  @Max(5, { message: MENSAGENS_CAMPO.quantidadeAnos })
  quantidade?: number;
}
