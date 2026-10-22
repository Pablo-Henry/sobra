import { ApiProperty } from '@nestjs/swagger';
import { LancamentoDto } from './lancamento.dto';

// Espelha o schema PaginaLancamentos do openapi.yaml
export class PaginaLancamentosDto {
  @ApiProperty({ type: [LancamentoDto] })
  itens: LancamentoDto[];

  @ApiProperty({ example: 1, type: 'integer' })
  pagina: number;

  @ApiProperty({ example: 20, type: 'integer' })
  tamanhoPagina: number;

  @ApiProperty({ example: 7, type: 'integer' })
  totalItens: number;

  @ApiProperty({ example: 1, type: 'integer' })
  totalPaginas: number;
}
