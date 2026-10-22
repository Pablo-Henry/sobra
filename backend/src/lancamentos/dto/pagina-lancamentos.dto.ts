import { ApiProperty } from '@nestjs/swagger';
import { LancamentoDto } from './lancamento.dto';

// Espelha o schema PaginaLancamentos do openapi.yaml
export class PaginaLancamentosDto {
  @ApiProperty({ type: [LancamentoDto] })
  itens: LancamentoDto[];

  @ApiProperty({ example: 1 })
  pagina: number;

  @ApiProperty({ example: 20 })
  tamanhoPagina: number;

  @ApiProperty({ example: 7 })
  totalItens: number;

  @ApiProperty({ example: 1 })
  totalPaginas: number;
}
