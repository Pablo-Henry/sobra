import { ApiProperty } from '@nestjs/swagger';
import { TipoLancamento } from '../../generated/prisma/client';

// Espelha o schema Categoria do openapi.yaml
export class CategoriaDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Alimentação' })
  nome: string;

  @ApiProperty({ enum: TipoLancamento, example: 'SAIDA' })
  tipo: string;

  @ApiProperty({ example: 'utensils', description: 'Nome de um ícone Lucide' })
  icone: string;

  @ApiProperty({ example: true, description: 'true para categorias do sistema (não podem ser excluídas)' })
  padrao: boolean;
}
