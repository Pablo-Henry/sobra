import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UsuarioAtual } from '../comum/decorators/usuario-atual.decorator';
import { ErroDto } from '../comum/swagger/erro.dto';
import { TipoLancamento } from '../generated/prisma/client';
import { CategoriasService } from './categorias.service';
import { CategoriaDto } from './dto/categoria.dto';
import { CriarCategoriaDto } from './dto/criar-categoria.dto';

@ApiTags('Categorias')
@ApiBearerAuth()
@Controller('categorias')
export class CategoriasController {
  constructor(private readonly categoriasService: CategoriasService) {}

  @Get()
  @ApiOperation({ summary: 'Listar categorias' })
  @ApiQuery({ name: 'tipo', enum: TipoLancamento, required: false })
  @ApiResponse({ status: 200, description: 'Categorias padrão do sistema e do usuário', type: [CategoriaDto] })
  @ApiResponse({ status: 401, description: 'Token ausente, inválido ou expirado', type: ErroDto })
  @ApiResponse({ status: 500, description: 'Erro inesperado no servidor', type: ErroDto })
  listar(@UsuarioAtual() usuarioId: string, @Query('tipo') tipo?: TipoLancamento) {
    return this.categoriasService.listar(usuarioId, tipo);
  }

  @Post()
  @ApiOperation({ summary: 'Criar categoria própria' })
  @ApiResponse({ status: 201, description: 'Categoria criada', type: CategoriaDto })
  @ApiResponse({ status: 400, description: 'Dados inválidos', type: ErroDto })
  @ApiResponse({ status: 401, description: 'Token ausente, inválido ou expirado', type: ErroDto })
  @ApiResponse({ status: 409, description: 'Já existe uma categoria com este nome e tipo', type: ErroDto })
  @ApiResponse({ status: 500, description: 'Erro inesperado no servidor', type: ErroDto })
  criar(@UsuarioAtual() usuarioId: string, @Body() dados: CriarCategoriaDto) {
    return this.categoriasService.criar(usuarioId, dados);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Excluir categoria própria' })
  @ApiResponse({ status: 204, description: 'Categoria excluída' })
  @ApiResponse({ status: 401, description: 'Token ausente, inválido ou expirado', type: ErroDto })
  @ApiResponse({ status: 404, description: 'Categoria não encontrada', type: ErroDto })
  @ApiResponse({ status: 409, description: 'Categoria possui lançamentos', type: ErroDto })
  @ApiResponse({ status: 500, description: 'Erro inesperado no servidor', type: ErroDto })
  excluir(@UsuarioAtual() usuarioId: string, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.categoriasService.excluir(usuarioId, id);
  }
}
