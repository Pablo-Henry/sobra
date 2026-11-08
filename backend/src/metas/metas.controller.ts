import { Body, Controller, Delete, Get, HttpCode, Post, Put, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiExtraModels, ApiOperation, ApiResponse, ApiTags, getSchemaPath } from '@nestjs/swagger';
import type { Response } from 'express';
import { UsuarioAtual } from '../comum/decorators/usuario-atual.decorator';
import { ErroDto } from '../comum/swagger/erro.dto';
import { AporteMetaDto } from './dto/aporte-meta.dto';
import { AporteMetaRespostaDto, MetaDto } from './dto/meta.dto';
import { SalvarMetaDto } from './dto/salvar-meta.dto';
import { MetasService } from './metas.service';

@ApiTags('Metas')
@ApiBearerAuth()
@ApiExtraModels(MetaDto, AporteMetaRespostaDto)
@Controller('metas')
export class MetasController {
  constructor(private readonly metasService: MetasService) {}

  @Get()
  @ApiOperation({ summary: 'Ver meta atual' })
  @ApiResponse({
    status: 200,
    description: 'Meta com progresso, ou null se o usuário não tiver meta',
    schema: { oneOf: [{ $ref: getSchemaPath(MetaDto) }, { type: 'null' }] },
  })
  @ApiResponse({ status: 401, description: 'Token ausente, inválido ou expirado', type: ErroDto })
  @ApiResponse({ status: 500, description: 'Erro inesperado no servidor', type: ErroDto })
  async buscar(@UsuarioAtual() usuarioId: string, @Res({ passthrough: true }) resposta: Response) {
    const meta = await this.metasService.buscar(usuarioId);
    resposta.json(meta);
  }

  @Put()
  @ApiOperation({ summary: 'Criar ou substituir meta' })
  @ApiResponse({ status: 200, description: 'Meta salva', type: MetaDto })
  @ApiResponse({ status: 400, description: 'Dados inválidos', type: ErroDto })
  @ApiResponse({ status: 401, description: 'Token ausente, inválido ou expirado', type: ErroDto })
  @ApiResponse({ status: 500, description: 'Erro inesperado no servidor', type: ErroDto })
  salvar(@UsuarioAtual() usuarioId: string, @Body() dados: SalvarMetaDto) {
    return this.metasService.salvar(usuarioId, dados);
  }

  @Delete()
  @HttpCode(204)
  @ApiOperation({ summary: 'Remover meta' })
  @ApiResponse({ status: 204, description: 'Meta removida' })
  @ApiResponse({ status: 401, description: 'Token ausente, inválido ou expirado', type: ErroDto })
  @ApiResponse({ status: 404, description: 'Meta não encontrada', type: ErroDto })
  @ApiResponse({ status: 500, description: 'Erro inesperado no servidor', type: ErroDto })
  remover(@UsuarioAtual() usuarioId: string) {
    return this.metasService.remover(usuarioId);
  }

  @Post('aporte')
  @ApiOperation({ summary: 'Registrar aporte manual na meta' })
  @ApiResponse({ status: 201, description: 'Aporte registrado', type: AporteMetaRespostaDto })
  @ApiResponse({ status: 400, description: 'Dados inválidos', type: ErroDto })
  @ApiResponse({ status: 401, description: 'Token ausente, inválido ou expirado', type: ErroDto })
  @ApiResponse({ status: 404, description: 'Meta não encontrada', type: ErroDto })
  @ApiResponse({ status: 500, description: 'Erro inesperado no servidor', type: ErroDto })
  aportar(@UsuarioAtual() usuarioId: string, @Body() dados: AporteMetaDto) {
    return this.metasService.aportar(usuarioId, dados);
  }

  @Post('retirada')
  @ApiOperation({ summary: 'Registrar retirada manual de valor da meta' })
  @ApiResponse({ status: 201, description: 'Retirada registrada', type: AporteMetaRespostaDto })
  @ApiResponse({ status: 400, description: 'Dados inválidos', type: ErroDto })
  @ApiResponse({ status: 401, description: 'Token ausente, inválido ou expirado', type: ErroDto })
  @ApiResponse({ status: 404, description: 'Meta não encontrada', type: ErroDto })
  @ApiResponse({ status: 500, description: 'Erro inesperado no servidor', type: ErroDto })
  retirar(@UsuarioAtual() usuarioId: string, @Body() dados: AporteMetaDto) {
    return this.metasService.retirar(usuarioId, dados);
  }
}
