import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, Length, Matches } from 'class-validator';
import { MENSAGENS_CAMPO } from '../../comum/mensagens';
import { SemHtml } from '../../comum/decorators/sem-html.decorator';
import { limparEspacos } from '../../comum/utilitarios/transformacoes';
import { TipoLancamento } from '../../generated/prisma/client';

// Mesmas 10 opções de ícone oferecidas na tela de categoria própria (icone-categoria.ts no front).
// Só documenta o enum no Swagger; o back-end ainda aceita qualquer slug (achado conhecido, ver relatório da Tarefa 20).
export const ICONES_CATEGORIA_SUGERIDOS = [
  'paw-print',
  'shopping-bag',
  'gift',
  'plane',
  'dumbbell',
  'baby',
  'car',
  'smartphone',
  'coffee',
  'piggy-bank',
] as const;

export class CriarCategoriaDto {
  @ApiProperty({ example: 'Pets', description: 'De 2 a 40 caracteres', minLength: 2, maxLength: 40 })
  @Transform(({ value }) => limparEspacos(value))
  @SemHtml({ message: MENSAGENS_CAMPO.nomeCategoria })
  @Length(2, 40, { message: MENSAGENS_CAMPO.nomeCategoria })
  nome: string;

  @ApiProperty({ enum: TipoLancamento, example: 'SAIDA' })
  @IsEnum(TipoLancamento, { message: MENSAGENS_CAMPO.tipo })
  tipo: TipoLancamento;

  @ApiProperty({
    example: 'paw-print',
    description: 'Nome de um ícone Lucide. A UI só oferece estas opções, mas a API aceita qualquer slug válido.',
    maxLength: 40,
    enum: ICONES_CATEGORIA_SUGERIDOS,
  })
  @Matches(/^[a-z0-9-]{1,40}$/, { message: MENSAGENS_CAMPO.nomeCategoria })
  icone: string;
}
