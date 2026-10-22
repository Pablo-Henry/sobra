import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, Min } from 'class-validator';
import { MENSAGENS_CAMPO } from '../../comum/mensagens';

export class FiltroAnoDto {
  @ApiProperty({ example: 2026, description: 'De 2000 até o ano atual + 1', type: 'integer', minimum: 2000 })
  @Type(() => Number)
  @IsInt({ message: MENSAGENS_CAMPO.ano })
  @Min(2000, { message: MENSAGENS_CAMPO.ano })
  ano: number;
}
