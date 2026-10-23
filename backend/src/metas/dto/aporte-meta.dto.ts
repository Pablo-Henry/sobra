import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Max, Min } from 'class-validator';
import { MENSAGENS_CAMPO } from '../../comum/mensagens';

export class AporteMetaDto {
  @ApiProperty({
    example: 50000,
    description: 'Valor em centavos, de 1 a 1.000.000.000',
    type: 'integer',
    minimum: 1,
    maximum: 1000000000,
  })
  @IsInt({ message: MENSAGENS_CAMPO.valorPositivo })
  @Min(1, { message: MENSAGENS_CAMPO.valorPositivo })
  @Max(1000000000, { message: MENSAGENS_CAMPO.valorPositivo })
  valorEmCentavos: number;
}
