import { ApiProperty } from '@nestjs/swagger';
import { CategoriaDto } from '../../categorias/dto/categoria.dto';

// Espelha o schema TotalCategoria do openapi.yaml
export class TotalCategoriaDto {
  @ApiProperty({ type: CategoriaDto })
  categoria: CategoriaDto;

  @ApiProperty({ example: 120000, type: 'integer' })
  totalEmCentavos: number;
}
