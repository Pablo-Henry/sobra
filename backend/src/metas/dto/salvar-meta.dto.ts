import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsDateString, IsInt, IsOptional, Length, Max, Min } from 'class-validator';
import { MENSAGENS_CAMPO } from '../../comum/mensagens';
import { SemHtml } from '../../comum/decorators/sem-html.decorator';
import { limparEspacos } from '../../comum/utilitarios/transformacoes';

export class SalvarMetaDto {
  @ApiProperty({
    example: 'Viagem para o Nordeste',
    description: 'De 2 a 60 caracteres',
    minLength: 2,
    maxLength: 60,
  })
  @Transform(({ value }) => limparEspacos(value))
  @SemHtml({ message: MENSAGENS_CAMPO.nomeMeta })
  @Length(2, 60, { message: MENSAGENS_CAMPO.nomeMeta })
  nome: string;

  // RN05/achado crítico: precisa ficar >= 1 para calcularProgressoMeta nunca dividir por zero
  @ApiProperty({
    example: 500000,
    description: 'Valor em centavos, de 1 a 1.000.000.000',
    type: 'integer',
    minimum: 1,
    maximum: 1000000000,
  })
  @IsInt({ message: MENSAGENS_CAMPO.valorPositivo })
  @Min(1, { message: MENSAGENS_CAMPO.valorPositivo })
  @Max(1000000000, { message: MENSAGENS_CAMPO.valorPositivo })
  valorAlvoEmCentavos: number;

  @ApiProperty({
    example: '2027-07-01',
    description: 'Opcional; se informado, precisa ser uma data futura',
    required: false,
    nullable: true,
    format: 'date',
  })
  @IsOptional()
  @IsDateString({ strict: true }, { message: MENSAGENS_CAMPO.prazoMeta })
  prazo?: string;
}
