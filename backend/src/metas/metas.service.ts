import { Injectable } from '@nestjs/common';
import { ExcecaoApi } from '../comum/excecao-api';
import { MENSAGENS_CAMPO } from '../comum/mensagens';
import { paraDataIso } from '../comum/utilitarios/datas';
import { comRetentativa } from '../comum/utilitarios/transacao-com-retentativa';
import { Meta, Prisma } from '../generated/prisma/client';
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

  // O aporte na Meta consome do mesmo "orçamento" de sobra do mês corrente que o card "Guarde 30%".
  // Essa condição depende de agregados de outras tabelas (sobra, valor guardado, outros aportes),
  // então leitura + validação + escrita rodam todas dentro de uma transação serializable: o Postgres
  // aborta uma das transações concorrentes se o conflito invalidar o que ela leu, em vez de deixar
  // as duas lerem o mesmo "disponível" e estourarem o limite juntas.
  async aportar(usuarioId: string, dados: AporteMetaDto) {
    const hoje = new Date();
    const mesAtual = hoje.getUTCMonth() + 1;
    const anoAtual = hoje.getUTCFullYear();

    return comRetentativa(() =>
      this.prisma.$transaction(
        async (tx) => {
          const metaAtual = await tx.meta.findUnique({ where: { usuarioId } });
          if (!metaAtual) {
            throw new ExcecaoApi(404, 'NAO_ENCONTRADO');
          }

          const { sobra, valorGuardadoEmCentavos } = await this.resumosService.sobraEValorGuardadoDoMes(
            tx,
            usuarioId,
            mesAtual,
            anoAtual,
          );
          const somaAportesMeta = await this.resumosService.somaAportesMetaDoMes(tx, usuarioId, mesAtual, anoAtual);

          let disponivel = sobra - valorGuardadoEmCentavos - somaAportesMeta;
          if (disponivel < 0) {
            disponivel = 0;
          }
          if (dados.valorEmCentavos > disponivel) {
            throw new ExcecaoApi(400, 'VALIDACAO_FALHOU', [
              { campo: 'valorEmCentavos', mensagem: MENSAGENS_CAMPO.valorAcimaDaSobra },
            ]);
          }

          const progressoAntes = calcularProgressoDoValor(
            metaAtual.valorAcumuladoEmCentavos,
            metaAtual.valorAlvoEmCentavos,
          );

          const metaAtualizada = await tx.meta.update({
            where: { usuarioId },
            data: { valorAcumuladoEmCentavos: { increment: dados.valorEmCentavos } },
          });
          await tx.aporteMeta.create({ data: { usuarioId, valorEmCentavos: dados.valorEmCentavos } });

          const progressoDepois = calcularProgressoDoValor(
            metaAtualizada.valorAcumuladoEmCentavos,
            metaAtualizada.valorAlvoEmCentavos,
          );
          const atingidaAgora = !progressoAntes.atingida && progressoDepois.atingida;

          return { ...this.montarResposta(metaAtualizada), atingidaAgora };
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      ),
    );
  }

  // Retirada de valor da Meta: simétrica ao aporte, mas não consome/verifica a sobra do mês.
  // A condição só depende da própria linha da Meta, então um UPDATE ... WHERE já basta: o Postgres
  // trava a linha durante o UPDATE, e só a quantidade de retiradas com saldo suficiente é aceita,
  // mesmo que várias cheguem ao mesmo tempo.
  async retirar(usuarioId: string, dados: AporteMetaDto) {
    const resultado = await this.prisma.meta.updateMany({
      where: { usuarioId, valorAcumuladoEmCentavos: { gte: dados.valorEmCentavos } },
      data: { valorAcumuladoEmCentavos: { decrement: dados.valorEmCentavos } },
    });

    if (resultado.count === 0) {
      // O UPDATE não afetou ninguém: ou a meta não existe, ou o valor é maior que o acumulado.
      const metaAtual = await this.prisma.meta.findUnique({ where: { usuarioId } });
      if (!metaAtual) {
        throw new ExcecaoApi(404, 'NAO_ENCONTRADO');
      }
      throw new ExcecaoApi(400, 'VALIDACAO_FALHOU', [
        { campo: 'valorEmCentavos', mensagem: MENSAGENS_CAMPO.valorAcimaDoAcumulado },
      ]);
    }

    const metaAtualizada = await this.prisma.meta.findUniqueOrThrow({ where: { usuarioId } });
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
