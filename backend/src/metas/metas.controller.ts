import { Body, Controller, Delete, Get, HttpCode, Put, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { UsuarioAtual } from '../comum/decorators/usuario-atual.decorator';
import { ErroDto } from '../comum/swagger/erro.dto';
import { MetaDto } from './dto/meta.dto';
import { SalvarMetaDto } from './dto/salvar-meta.dto';
import { MetasService } from './metas.service';

@ApiTags('Metas')
@ApiBearerAuth()
@Controller('metas')
export class MetasController {
  constructor(private readonly metasService: MetasService) {}

  @Get()
  @ApiOperation({ summary: 'Ver meta atual' })
  @ApiResponse({ status: 200, description: 'Meta com progresso, ou null se o usuário não tiver meta', type: MetaDto })
  @ApiResponse({ status: 401, description: 'Token ausente, inválido ou expirado', type: ErroDto })
  async buscar(@UsuarioAtual() usuarioId: string, @Res({ passthrough: true }) resposta: Response) {
    const meta = await this.metasService.buscar(usuarioId);
    resposta.json(meta);
  }

  @Put()
  @ApiOperation({ summary: 'Criar ou substituir meta' })
  @ApiResponse({ status: 200, description: 'Meta salva', type: MetaDto })
  @ApiResponse({ status: 400, description: 'Dados inválidos', type: ErroDto })
  @ApiResponse({ status: 401, description: 'Token ausente, inválido ou expirado', type: ErroDto })
  salvar(@UsuarioAtual() usuarioId: string, @Body() dados: SalvarMetaDto) {
    return this.metasService.salvar(usuarioId, dados);
  }

  @Delete()
  @HttpCode(204)
  @ApiOperation({ summary: 'Remover meta' })
  @ApiResponse({ status: 204, description: 'Meta removida' })
  @ApiResponse({ status: 401, description: 'Token ausente, inválido ou expirado', type: ErroDto })
  @ApiResponse({ status: 404, description: 'Meta não encontrada', type: ErroDto })
  remover(@UsuarioAtual() usuarioId: string) {
    return this.metasService.remover(usuarioId);
  }
}
