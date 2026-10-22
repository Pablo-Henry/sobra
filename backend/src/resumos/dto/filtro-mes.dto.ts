import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';
import { MENSAGENS_CAMPO } from '../../comum/mensagens';

export class FiltroMesDto {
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
}
