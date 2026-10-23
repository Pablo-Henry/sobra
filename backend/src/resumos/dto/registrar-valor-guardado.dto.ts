import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Max, Min } from 'class-validator';
import { MENSAGENS_CAMPO } from '../../comum/mensagens';

export class RegistrarValorGuardadoDto {
  @ApiProperty({
    example: 150000,
    description: 'Valor em centavos, de 0 (nada guardado) a 1.000.000.000. Substitui o valor do mês, não soma.',
    type: 'integer',
    minimum: 0,
    maximum: 1000000000,
  })
  @IsInt({ message: MENSAGENS_CAMPO.valorGuardado })
  @Min(0, { message: MENSAGENS_CAMPO.valorGuardado })
  @Max(1000000000, { message: MENSAGENS_CAMPO.valorGuardado })
  valorEmCentavos: number;
}
