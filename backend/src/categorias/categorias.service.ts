import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ExcecaoApi } from '../comum/excecao-api';
import { MENSAGENS_CAMPO } from '../comum/mensagens';
import { Prisma, TipoLancamento } from '../generated/prisma/client';
import { mapearCategoria } from './categoria.mapeador';
import { CriarCategoriaDto } from './dto/criar-categoria.dto';

@Injectable()
export class CategoriasService {
  constructor(private readonly prisma: PrismaService) {}

  async listar(usuarioId: string, tipo?: TipoLancamento) {
    const filtro: Prisma.CategoriaWhereInput = { OR: [{ usuarioId: null }, { usuarioId }] };
    if (tipo) {
      filtro.tipo = tipo;
    }
    const categorias = await this.prisma.categoria.findMany({
      where: filtro,
      orderBy: [{ usuarioId: 'asc' }, { nome: 'asc' }],
    });
    return categorias.map(mapearCategoria);
  }

  async criar(usuarioId: string, dados: CriarCategoriaDto) {
    // Checa também as padrão, para não haver duas "Alimentação" na lista
    const existente = await this.prisma.categoria.findFirst({
      where: {
        nome: { equals: dados.nome, mode: 'insensitive' },
        tipo: dados.tipo,
        OR: [{ usuarioId: null }, { usuarioId }],
      },
    });
    if (existente) {
      throw new ExcecaoApi(409, 'CATEGORIA_JA_EXISTE');
    }
    const categoria = await this.prisma.categoria.create({ data: { ...dados, usuarioId } });
    return mapearCategoria(categoria);
  }

  async excluir(usuarioId: string, id: string) {
    const categoria = await this.prisma.categoria.findFirst({ where: { id, usuarioId } });
    if (!categoria) {
      throw new ExcecaoApi(404, 'NAO_ENCONTRADO');
    }
    const emUso = await this.prisma.lancamento.count({ where: { categoriaId: id } });
    if (emUso > 0) {
      throw new ExcecaoApi(409, 'CATEGORIA_EM_USO');
    }
    await this.prisma.categoria.delete({ where: { id } });
  }

  // Usado pelo módulo de lançamentos para validar a categoriaId do lançamento
  async buscarDisponivel(usuarioId: string, categoriaId: string, tipo: TipoLancamento) {
    const categoria = await this.prisma.categoria.findFirst({
      where: { id: categoriaId, OR: [{ usuarioId: null }, { usuarioId }] },
    });
    if (!categoria) {
      throw new ExcecaoApi(400, 'VALIDACAO_FALHOU', [{ campo: 'categoriaId', mensagem: MENSAGENS_CAMPO.categoria }]);
    }
    if (categoria.tipo !== tipo) {
      throw new ExcecaoApi(400, 'VALIDACAO_FALHOU', [
        { campo: 'categoriaId', mensagem: MENSAGENS_CAMPO.categoriaOutroTipo },
      ]);
    }
    return categoria;
  }
}
