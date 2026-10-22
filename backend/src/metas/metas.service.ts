import { Injectable } from '@nestjs/common';
import { ExcecaoApi } from '../comum/excecao-api';
import { MENSAGENS_CAMPO } from '../comum/mensagens';
import { paraDataIso } from '../comum/utilitarios/datas';
import { Meta } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { calcularProgressoMeta } from '../resumos/calculos-resumo';
import { ResumosService } from '../resumos/resumos.service';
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
    // Substituir a meta recomeça o progresso: o criadoEm volta a ser agora
    const meta = await this.prisma.meta.upsert({
      where: { usuarioId },
      create: { usuarioId, nome: dados.nome, valorAlvoEmCentavos: dados.valorAlvoEmCentavos, prazo },
      update: { nome: dados.nome, valorAlvoEmCentavos: dados.valorAlvoEmCentavos, prazo, criadoEm: new Date() },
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

  private async montarResposta(meta: Meta) {
    const sobras = await this.resumosService.sobrasMensaisDesde(meta.usuarioId, meta.criadoEm, new Date());
    const calculo = calcularProgressoMeta(sobras, meta.valorAlvoEmCentavos);
    let prazo: string | null = null;
    if (meta.prazo) {
      prazo = paraDataIso(meta.prazo);
    }
    return {
      id: meta.id,
      nome: meta.nome,
      valorAlvoEmCentavos: meta.valorAlvoEmCentavos,
      prazo,
      valorAcumuladoEmCentavos: calculo.valorAcumulado,
      progresso: calculo.progresso,
      atingida: calculo.atingida,
      criadoEm: meta.criadoEm.toISOString(),
    };
  }
}
