import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsDateString, IsEnum, IsInt, IsOptional, IsUUID, Length, Max, Min } from 'class-validator';
import { MENSAGENS_CAMPO } from '../../comum/mensagens';
import { SemHtml } from '../../comum/decorators/sem-html.decorator';
import { limparEspacos } from '../../comum/utilitarios/transformacoes';
import { TipoLancamento } from '../../generated/prisma/client';

export class CriarLancamentoDto {
  @ApiProperty({ enum: TipoLancamento, example: 'SAIDA' })
  @IsEnum(TipoLancamento, { message: MENSAGENS_CAMPO.tipo })
  tipo: TipoLancamento;

  @ApiProperty({
    example: 'Mercado do mês',
    description: 'De 2 a 100 caracteres, sem < > { } \\ nem "javascript:"',
    minLength: 2,
    maxLength: 100,
  })
  @Transform(({ value }) => limparEspacos(value))
  @SemHtml({ message: MENSAGENS_CAMPO.descricao })
  @Length(2, 100, { message: MENSAGENS_CAMPO.descricao })
  descricao: string;

  @ApiProperty({
    example: 45890,
    description: 'Valor em centavos, de 1 a 1.000.000.000',
    type: 'integer',
    minimum: 1,
    maximum: 1000000000,
  })
  @IsInt({ message: MENSAGENS_CAMPO.valorPositivo })
  @Min(1, { message: MENSAGENS_CAMPO.valorPositivo })
  @Max(1000000000, { message: MENSAGENS_CAMPO.valorPositivo })
  valorEmCentavos: number;

  @ApiProperty({ example: 11, description: 'Mês em que o lançamento é contado (1 a 12)', type: 'integer', minimum: 1, maximum: 12 })
  @IsInt({ message: MENSAGENS_CAMPO.mes })
  @Min(1, { message: MENSAGENS_CAMPO.mes })
  @Max(12, { message: MENSAGENS_CAMPO.mes })
  mes: number;

  @ApiProperty({ example: 2026, description: 'Ano em que o lançamento é contado, de 2000 até o ano atual + 1', type: 'integer', minimum: 2000 })
  @IsInt({ message: MENSAGENS_CAMPO.ano })
  @Min(2000, { message: MENSAGENS_CAMPO.ano })
  ano: number;

  @ApiPropertyOptional({
    example: '2026-11-21',
    description: 'Data opcional de quando a compra/recebimento realmente aconteceu — só informativo, não define o mês contado',
    format: 'date',
  })
  @IsOptional()
  @IsDateString({ strict: true }, { message: MENSAGENS_CAMPO.dataLancamento })
  data?: string;

  @ApiProperty({
    description: 'Categoria padrão ou do usuário, do mesmo tipo do lançamento',
    format: 'uuid',
  })
  @IsUUID('4', { message: MENSAGENS_CAMPO.categoria })
  categoriaId: string;
}
