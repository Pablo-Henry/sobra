import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { MENSAGENS_CAMPO } from '../../comum/mensagens';
import { TipoLancamento } from '../../generated/prisma/client';
import { FiltroMesDto } from './filtro-mes.dto';

export class FiltroCategoriasResumoDto extends FiltroMesDto {
  @ApiProperty({ enum: TipoLancamento, example: 'SAIDA' })
  @IsEnum(TipoLancamento, { message: MENSAGENS_CAMPO.tipo })
  tipo: TipoLancamento;
}
