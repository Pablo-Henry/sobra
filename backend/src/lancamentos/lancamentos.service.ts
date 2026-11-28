import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CategoriasService } from '../categorias/categorias.service';
import { ExcecaoApi } from '../comum/excecao-api';
import { MENSAGENS_CAMPO } from '../comum/mensagens';
import { Prisma } from '../generated/prisma/client';
import { mapearLancamento } from './lancamento.mapeador';
import { AtualizarLancamentoDto } from './dto/atualizar-lancamento.dto';
import { CriarLancamentoDto } from './dto/criar-lancamento.dto';
import { FiltroLancamentosDto } from './dto/filtro-lancamentos.dto';

const TAMANHO_PAGINA = 20;

// RN09: data entre 01/01/2000 e 31/12 do ano seguinte ao ano atual
function validarDataLancamento(data: string) {
  const ano = Number(data.substring(0, 4));
  const anoMaximo = new Date().getUTCFullYear() + 1;
  if (ano < 2000 || ano > anoMaximo) {
    throw new ExcecaoApi(400, 'VALIDACAO_FALHOU', [{ campo: 'data', mensagem: MENSAGENS_CAMPO.dataLancamento }]);
  }
}

// RN06: ano não pode passar do ano atual + 1 (o @Min(2000) do DTO já cobre o mínimo)
function validarAno(ano: number) {
  const anoMaximo = new Date().getUTCFullYear() + 1;
  if (ano > anoMaximo) {
    throw new ExcecaoApi(400, 'VALIDACAO_FALHOU', [{ campo: 'ano', mensagem: MENSAGENS_CAMPO.ano }]);
  }
}

@Injectable()
export class LancamentosService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly categoriasService: CategoriasService,
  ) {}

  async listar(usuarioId: string, filtro: FiltroLancamentosDto) {
    let pagina = 1;
    if (filtro.pagina) {
      pagina = filtro.pagina;
    }
    const condicao: Prisma.LancamentoWhereInput = {
      usuarioId,
      tipo: filtro.tipo,
      mes: filtro.mes,
      ano: filtro.ano,
    };
    const totalItens = await this.prisma.lancamento.count({ where: condicao });
    const itens = await this.prisma.lancamento.findMany({
      where: condicao,
      include: { categoria: true },
      orderBy: [{ data: { sort: 'desc', nulls: 'last' } }, { criadoEm: 'desc' }],
      skip: (pagina - 1) * TAMANHO_PAGINA,
      take: TAMANHO_PAGINA,
    });
    return {
      itens: itens.map(mapearLancamento),
      pagina,
      tamanhoPagina: TAMANHO_PAGINA,
      totalItens,
      totalPaginas: Math.ceil(totalItens / TAMANHO_PAGINA),
    };
  }

  async criar(usuarioId: string, dados: CriarLancamentoDto) {
    validarAno(dados.ano);
    let data: Date | null = null;
    if (dados.data) {
      validarDataLancamento(dados.data);
      data = new Date(dados.data);
    }
    await this.categoriasService.buscarDisponivel(usuarioId, dados.categoriaId, dados.tipo);
    const lancamento = await this.prisma.lancamento.create({
      data: {
        tipo: dados.tipo,
        descricao: dados.descricao,
        valorEmCentavos: dados.valorEmCentavos,
        mes: dados.mes,
        ano: dados.ano,
        data,
        categoriaId: dados.categoriaId,
        usuarioId,
      },
      include: { categoria: true },
    });
    return mapearLancamento(lancamento);
  }

  // Busca garantindo que é do usuário. Se não for, 404 (RN07)
  private async buscarDoUsuario(usuarioId: string, id: string) {
    const lancamento = await this.prisma.lancamento.findFirst({ where: { id, usuarioId } });
    if (!lancamento) {
      throw new ExcecaoApi(404, 'NAO_ENCONTRADO');
    }
    return lancamento;
  }

  async atualizar(usuarioId: string, id: string, dados: AtualizarLancamentoDto) {
    this.garantirPeloMenosUmCampo(dados);
    const atual = await this.buscarDoUsuario(usuarioId, id);

    let tipoFinal = atual.tipo;
    if (dados.tipo !== undefined) {
      tipoFinal = dados.tipo;
    }
    let categoriaFinal = atual.categoriaId;
    if (dados.categoriaId !== undefined) {
      categoriaFinal = dados.categoriaId;
    }
    await this.categoriasService.buscarDisponivel(usuarioId, categoriaFinal, tipoFinal);

    const novosDados: Prisma.LancamentoUncheckedUpdateInput = {};
    if (dados.tipo !== undefined) {
      novosDados.tipo = dados.tipo;
    }
    if (dados.descricao !== undefined) {
      novosDados.descricao = dados.descricao;
    }
    if (dados.valorEmCentavos !== undefined) {
      novosDados.valorEmCentavos = dados.valorEmCentavos;
    }
    if (dados.categoriaId !== undefined) {
      novosDados.categoriaId = dados.categoriaId;
    }
    if (dados.data !== undefined) {
      validarDataLancamento(dados.data);
      novosDados.data = new Date(dados.data);
    }

    const lancamento = await this.prisma.lancamento.update({
      where: { id },
      data: novosDados,
      include: { categoria: true },
    });
    return mapearLancamento(lancamento);
  }

  async excluir(usuarioId: string, id: string) {
    await this.buscarDoUsuario(usuarioId, id);
    await this.prisma.lancamento.delete({ where: { id } });
  }

  // O PATCH precisa de pelo menos um campo (nunca um corpo vazio)
  private garantirPeloMenosUmCampo(dados: AtualizarLancamentoDto) {
    const nenhumCampoEnviado =
      dados.tipo === undefined &&
      dados.descricao === undefined &&
      dados.valorEmCentavos === undefined &&
      dados.data === undefined &&
      dados.categoriaId === undefined;
    if (nenhumCampoEnviado) {
      throw new ExcecaoApi(400, 'VALIDACAO_FALHOU', [
        { campo: 'corpo', mensagem: MENSAGENS_CAMPO.nenhumCampoInformado },
      ]);
    }
  }
}
