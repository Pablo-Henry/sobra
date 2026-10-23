import { Injectable } from '@nestjs/common';
import { ExcecaoApi } from '../comum/excecao-api';
import { MENSAGENS_CAMPO } from '../comum/mensagens';
import { paraDataIso } from '../comum/utilitarios/datas';
import { Meta } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { calcularProgressoDoValor } from '../resumos/calculos-resumo';
import { AporteMetaDto } from './dto/aporte-meta.dto';
import { SalvarMetaDto } from './dto/salvar-meta.dto';

@Injectable()
export class MetasService {
  constructor(private readonly prisma: PrismaService) {}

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
    const progressoAntes = calcularProgressoDoValor(metaAtual.valorAcumuladoEmCentavos, metaAtual.valorAlvoEmCentavos);

    // Incrementa direto no banco (não lê-soma-escreve) para não perder aporte simultâneo
    const metaAtualizada = await this.prisma.meta.update({
      where: { usuarioId },
      data: { valorAcumuladoEmCentavos: { increment: dados.valorEmCentavos } },
    });

    const progressoDepois = calcularProgressoDoValor(
      metaAtualizada.valorAcumuladoEmCentavos,
      metaAtualizada.valorAlvoEmCentavos,
    );
    const atingidaAgora = !progressoAntes.atingida && progressoDepois.atingida;

    return { ...this.montarResposta(metaAtualizada), atingidaAgora };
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
