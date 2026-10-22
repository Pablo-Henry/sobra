import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UsuarioAtual } from '../comum/decorators/usuario-atual.decorator';
import { ErroDto } from '../comum/swagger/erro.dto';
import { AtualizarLancamentoDto } from './dto/atualizar-lancamento.dto';
import { CriarLancamentoDto } from './dto/criar-lancamento.dto';
import { FiltroLancamentosDto } from './dto/filtro-lancamentos.dto';
import { LancamentoDto } from './dto/lancamento.dto';
import { PaginaLancamentosDto } from './dto/pagina-lancamentos.dto';
import { LancamentosService } from './lancamentos.service';

@ApiTags('Lançamentos')
@ApiBearerAuth()
@Controller('lancamentos')
export class LancamentosController {
  constructor(private readonly lancamentosService: LancamentosService) {}

  @Get()
  @ApiOperation({ summary: 'Listar lançamentos do mês' })
  @ApiResponse({ status: 200, description: 'Página de lançamentos', type: PaginaLancamentosDto })
  @ApiResponse({ status: 400, description: 'Parâmetros inválidos', type: ErroDto })
  @ApiResponse({ status: 401, description: 'Token ausente, inválido ou expirado', type: ErroDto })
  @ApiResponse({ status: 500, description: 'Erro inesperado no servidor', type: ErroDto })
  listar(@UsuarioAtual() usuarioId: string, @Query() filtro: FiltroLancamentosDto) {
    return this.lancamentosService.listar(usuarioId, filtro);
  }

  @Post()
  @ApiOperation({ summary: 'Criar lançamento (entrada ou saída)' })
  @ApiResponse({ status: 201, description: 'Lançamento criado', type: LancamentoDto })
  @ApiResponse({ status: 400, description: 'Dados inválidos', type: ErroDto })
  @ApiResponse({ status: 401, description: 'Token ausente, inválido ou expirado', type: ErroDto })
  @ApiResponse({ status: 500, description: 'Erro inesperado no servidor', type: ErroDto })
  criar(@UsuarioAtual() usuarioId: string, @Body() dados: CriarLancamentoDto) {
    return this.lancamentosService.criar(usuarioId, dados);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Editar lançamento' })
  @ApiResponse({ status: 200, description: 'Lançamento atualizado', type: LancamentoDto })
  @ApiResponse({ status: 400, description: 'Dados inválidos', type: ErroDto })
  @ApiResponse({ status: 401, description: 'Token ausente, inválido ou expirado', type: ErroDto })
  @ApiResponse({ status: 404, description: 'Lançamento não encontrado', type: ErroDto })
  @ApiResponse({ status: 500, description: 'Erro inesperado no servidor', type: ErroDto })
  atualizar(
    @UsuarioAtual() usuarioId: string,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dados: AtualizarLancamentoDto,
  ) {
    return this.lancamentosService.atualizar(usuarioId, id, dados);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Excluir lançamento' })
  @ApiResponse({ status: 204, description: 'Lançamento excluído' })
  @ApiResponse({ status: 401, description: 'Token ausente, inválido ou expirado', type: ErroDto })
  @ApiResponse({ status: 404, description: 'Lançamento não encontrado', type: ErroDto })
  @ApiResponse({ status: 500, description: 'Erro inesperado no servidor', type: ErroDto })
  excluir(@UsuarioAtual() usuarioId: string, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.lancamentosService.excluir(usuarioId, id);
  }
}
