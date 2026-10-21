import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, Length, Matches } from 'class-validator';
import { MENSAGENS_CAMPO } from '../../comum/mensagens';
import { SemHtml } from '../../comum/decorators/sem-html.decorator';
import { limparEspacos } from '../../comum/utilitarios/transformacoes';
import { TipoLancamento } from '../../generated/prisma/client';

export class CriarCategoriaDto {
  @ApiProperty({ example: 'Pets', description: 'De 2 a 40 caracteres' })
  @Transform(({ value }) => limparEspacos(value))
  @SemHtml({ message: MENSAGENS_CAMPO.nomeCategoria })
  @Length(2, 40, { message: MENSAGENS_CAMPO.nomeCategoria })
  nome: string;

  @ApiProperty({ enum: TipoLancamento, example: 'SAIDA' })
  @IsEnum(TipoLancamento, { message: MENSAGENS_CAMPO.tipo })
  tipo: TipoLancamento;

  @ApiProperty({ example: 'paw-print', description: 'Nome de um ícone Lucide' })
  @Matches(/^[a-z0-9-]{1,40}$/, { message: MENSAGENS_CAMPO.nomeCategoria })
  icone: string;
}
