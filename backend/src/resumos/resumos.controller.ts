import { Body, Controller, Get, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UsuarioAtual } from '../comum/decorators/usuario-atual.decorator';
import { ErroDto } from '../comum/swagger/erro.dto';
import { FiltroAnoDto } from './dto/filtro-ano.dto';
import { FiltroCategoriasResumoDto } from './dto/filtro-categorias-resumo.dto';
import { FiltroComparativoDto } from './dto/filtro-comparativo.dto';
import { FiltroMesDto } from './dto/filtro-mes.dto';
import { RegistrarValorGuardadoDto } from './dto/registrar-valor-guardado.dto';
import { ResumoAnualDto } from './dto/resumo-anual.dto';
import { ResumoMensalDto } from './dto/resumo-mensal.dto';
import { TotalAnoDto } from './dto/total-ano.dto';
import { TotalCategoriaDto } from './dto/total-categoria.dto';
import { ResumosService } from './resumos.service';

const QUANTIDADE_PADRAO_COMPARATIVO = 3;

@ApiTags('Resumos')
@ApiBearerAuth()
@Controller('resumos')
export class ResumosController {
  constructor(private readonly resumosService: ResumosService) {}

  @Get('mensal')
  @ApiOperation({ summary: 'Resumo do mês' })
  @ApiResponse({ status: 200, description: 'Resumo mensal', type: ResumoMensalDto })
  @ApiResponse({ status: 400, description: 'Parâmetros inválidos', type: ErroDto })
  @ApiResponse({ status: 401, description: 'Token ausente, inválido ou expirado', type: ErroDto })
  @ApiResponse({ status: 500, description: 'Erro inesperado no servidor', type: ErroDto })
  mensal(@UsuarioAtual() usuarioId: string, @Query() filtro: FiltroMesDto) {
    return this.resumosService.mensal(usuarioId, filtro.mes, filtro.ano);
  }

  @Put('mensal/guardado')
  @ApiOperation({ summary: 'Registrar quanto guardou no mês (substitui o valor anterior)' })
  @ApiResponse({ status: 200, description: 'Resumo mensal atualizado', type: ResumoMensalDto })
  @ApiResponse({ status: 400, description: 'Dados ou parâmetros inválidos', type: ErroDto })
  @ApiResponse({ status: 401, description: 'Token ausente, inválido ou expirado', type: ErroDto })
  @ApiResponse({ status: 500, description: 'Erro inesperado no servidor', type: ErroDto })
  registrarValorGuardado(
    @UsuarioAtual() usuarioId: string,
    @Query() filtro: FiltroMesDto,
    @Body() dados: RegistrarValorGuardadoDto,
  ) {
    return this.resumosService.registrarValorGuardado(usuarioId, filtro.mes, filtro.ano, dados.valorEmCentavos);
  }

  @Get('mensal/categorias')
  @ApiOperation({ summary: 'Totais por categoria no mês' })
  @ApiResponse({
    status: 200,
    description: 'Total de cada categoria no mês (só categorias com valor > 0), do maior para o menor',
    type: [TotalCategoriaDto],
  })
  @ApiResponse({ status: 400, description: 'Parâmetros inválidos', type: ErroDto })
  @ApiResponse({ status: 401, description: 'Token ausente, inválido ou expirado', type: ErroDto })
  @ApiResponse({ status: 500, description: 'Erro inesperado no servidor', type: ErroDto })
  porCategoria(@UsuarioAtual() usuarioId: string, @Query() filtro: FiltroCategoriasResumoDto) {
    return this.resumosService.porCategoria(usuarioId, filtro.mes, filtro.ano, filtro.tipo);
  }

  @Get('anual')
  @ApiOperation({ summary: 'Fechamento do ano' })
  @ApiResponse({ status: 200, description: 'Resumo anual', type: ResumoAnualDto })
  @ApiResponse({ status: 400, description: 'Parâmetros inválidos', type: ErroDto })
  @ApiResponse({ status: 401, description: 'Token ausente, inválido ou expirado', type: ErroDto })
  @ApiResponse({ status: 500, description: 'Erro inesperado no servidor', type: ErroDto })
  anual(@UsuarioAtual() usuarioId: string, @Query() filtro: FiltroAnoDto) {
    return this.resumosService.anual(usuarioId, filtro.ano);
  }

  @Get('comparativo-anos')
  @ApiOperation({ summary: 'Comparativo entre anos' })
  @ApiResponse({ status: 200, description: 'Totais por ano', type: [TotalAnoDto] })
  @ApiResponse({ status: 400, description: 'Parâmetros inválidos', type: ErroDto })
  @ApiResponse({ status: 401, description: 'Token ausente, inválido ou expirado', type: ErroDto })
  @ApiResponse({ status: 500, description: 'Erro inesperado no servidor', type: ErroDto })
  comparativoAnos(@UsuarioAtual() usuarioId: string, @Query() filtro: FiltroComparativoDto) {
    let quantidade = QUANTIDADE_PADRAO_COMPARATIVO;
    if (filtro.quantidade !== undefined) {
      quantidade = filtro.quantidade;
    }
    return this.resumosService.comparativoAnos(usuarioId, quantidade);
  }
}
