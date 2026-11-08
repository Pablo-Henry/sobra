import { Injectable } from '@nestjs/common';
import { ExcecaoApi } from '../comum/excecao-api';
import { MENSAGENS_CAMPO } from '../comum/mensagens';
import { paraDataIso } from '../comum/utilitarios/datas';
import { Meta } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { calcularProgressoDoValor } from '../resumos/calculos-resumo';
import { ResumosService } from '../resumos/resumos.service';
import { AporteMetaDto } from './dto/aporte-meta.dto';
import { SalvarMetaDto } from './dto/salvar-meta.dto';

@Injectable()
export class MetasService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly resumosService: ResumosService,
  ) {}

  async buscar(usuarioId: string) {
    const meta = await this.prisma.meta.findUnique({ where: { usuarioId } });
    if (!meta) {
      return null;
    }
    return this.montarResposta(meta);
  }

  async salvar(usuarioId: string, dados: SalvarMetaDto) {
    let prazo: Date | null = null;
    if (dados.prazo) {
      prazo = new Date(dados.prazo);
      if (prazo <= new Date()) {
        throw new ExcecaoApi(400, 'VALIDACAO_FALHOU', [{ campo: 'prazo', mensagem: MENSAGENS_CAMPO.prazoMeta }]);
      }
    }
    // Substituir a meta recomeça o progresso: o acumulado e o criadoEm voltam a zero/agora
    const meta = await this.prisma.meta.upsert({
      where: { usuarioId },
      create: { usuarioId, nome: dados.nome, valorAlvoEmCentavos: dados.valorAlvoEmCentavos, prazo },
      update: {
        nome: dados.nome,
        valorAlvoEmCentavos: dados.valorAlvoEmCentavos,
        prazo,
        criadoEm: new Date(),
        valorAcumuladoEmCentavos: 0,
      },
    });
    return this.montarResposta(meta);
  }

  async remover(usuarioId: string) {
    const meta = await this.prisma.meta.findUnique({ where: { usuarioId } });
    if (!meta) {
      throw new ExcecaoApi(404, 'NAO_ENCONTRADO');
    }
    await this.prisma.meta.delete({ where: { usuarioId } });
  }

  async aportar(usuarioId: string, dados: AporteMetaDto) {
    const metaAtual = await this.prisma.meta.findUnique({ where: { usuarioId } });
    if (!metaAtual) {
      throw new ExcecaoApi(404, 'NAO_ENCONTRADO');
    }

    // O aporte na Meta consome do mesmo "orçamento" de sobra do mês corrente que o card "Guarde 30%"
    const hoje = new Date();
    const mesAtual = hoje.getUTCMonth() + 1;
    const anoAtual = hoje.getUTCFullYear();
    const resumo = await this.resumosService.mensal(usuarioId, mesAtual, anoAtual);
    const somaAportesMeta = await this.resumosService.somaAportesMetaDoMes(usuarioId, mesAtual, anoAtual);

    let disponivel = resumo.sobra - resumo.valorGuardadoEmCentavos - somaAportesMeta;
    if (disponivel < 0) {
      disponivel = 0;
    }
    if (dados.valorEmCentavos > disponivel) {
      throw new ExcecaoApi(400, 'VALIDACAO_FALHOU', [
        { campo: 'valorEmCentavos', mensagem: MENSAGENS_CAMPO.valorAcimaDaSobra },
      ]);
    }

    const progressoAntes = calcularProgressoDoValor(metaAtual.valorAcumuladoEmCentavos, metaAtual.valorAlvoEmCentavos);

    // Incrementa direto no banco (não lê-soma-escreve) para não perder aporte simultâneo
    const metaAtualizada = await this.prisma.meta.update({
      where: { usuarioId },
      data: { valorAcumuladoEmCentavos: { increment: dados.valorEmCentavos } },
    });
    await this.prisma.aporteMeta.create({ data: { usuarioId, valorEmCentavos: dados.valorEmCentavos } });

    const progressoDepois = calcularProgressoDoValor(
      metaAtualizada.valorAcumuladoEmCentavos,
      metaAtualizada.valorAlvoEmCentavos,
    );
    const atingidaAgora = !progressoAntes.atingida && progressoDepois.atingida;

    return { ...this.montarResposta(metaAtualizada), atingidaAgora };
  }

  // Retirada de valor da Meta: simétrica ao aporte, mas não consome/verifica a sobra do mês
  async retirar(usuarioId: string, dados: AporteMetaDto) {
    const metaAtual = await this.prisma.meta.findUnique({ where: { usuarioId } });
    if (!metaAtual) {
      throw new ExcecaoApi(404, 'NAO_ENCONTRADO');
    }
    if (dados.valorEmCentavos > metaAtual.valorAcumuladoEmCentavos) {
      throw new ExcecaoApi(400, 'VALIDACAO_FALHOU', [
        { campo: 'valorEmCentavos', mensagem: MENSAGENS_CAMPO.valorAcimaDoAcumulado },
      ]);
    }

    const metaAtualizada = await this.prisma.meta.update({
      where: { usuarioId },
      data: { valorAcumuladoEmCentavos: { decrement: dados.valorEmCentavos } },
    });
    // Histórico com valor negativo, pra somaAportesMetaDoMes já descontar a retirada automaticamente
    await this.prisma.aporteMeta.create({ data: { usuarioId, valorEmCentavos: -dados.valorEmCentavos } });

    return { ...this.montarResposta(metaAtualizada), atingidaAgora: false };
  }

  private montarResposta(meta: Meta) {
    const calculo = calcularProgressoDoValor(meta.valorAcumuladoEmCentavos, meta.valorAlvoEmCentavos);
    let prazo: string | null = null;
    if (meta.prazo) {
      prazo = paraDataIso(meta.prazo);
    }
    return {
      id: meta.id,
      nome: meta.nome,
      valorAlvoEmCentavos: meta.valorAlvoEmCentavos,
      prazo,
      valorAcumuladoEmCentavos: meta.valorAcumuladoEmCentavos,
      progresso: calculo.progresso,
      atingida: calculo.atingida,
      criadoEm: meta.criadoEm.toISOString(),
    };
  }
}
