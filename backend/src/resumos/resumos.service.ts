import { Injectable } from '@nestjs/common';
import { mapearCategoria } from '../categorias/categoria.mapeador';
import { ExcecaoApi } from '../comum/excecao-api';
import { MENSAGENS_CAMPO } from '../comum/mensagens';
import { intervaloDoAno, intervaloDoMes } from '../comum/utilitarios/datas';
import { comRetentativa } from '../comum/utilitarios/transacao-com-retentativa';
import { Prisma, TipoLancamento } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  agruparPorMes,
  calcularPercentualGuardado,
  calcularValorSugerido,
  definirSituacaoSobra,
} from './calculos-resumo';

// Aceita o client normal ou o `tx` de uma transação, pra rodar a mesma query nos dois casos
type ClientePrisma = PrismaService | Prisma.TransactionClient;

@Injectable()
export class ResumosService {
  constructor(private readonly prisma: PrismaService) {}

  // RN06/9.2: ano precisa estar entre 2000 e o ano atual + 1
  private validarAno(ano: number) {
    const anoMaximo = new Date().getUTCFullYear() + 1;
    if (ano > anoMaximo) {
      throw new ExcecaoApi(400, 'VALIDACAO_FALHOU', [{ campo: 'ano', mensagem: MENSAGENS_CAMPO.ano }]);
    }
  }

  async mensal(usuarioId: string, mes: number, ano: number) {
    this.validarAno(ano);
    const usuario = await this.prisma.usuario.findUniqueOrThrow({ where: { id: usuarioId } });
    const { totalEntradas, totalSaidas } = await this.buscarTotaisDoMes(this.prisma, usuarioId, mes, ano);

    const valorGuardado = await this.prisma.valorGuardado.findUnique({
      where: { usuarioId_mes_ano: { usuarioId, mes, ano } },
    });
    return this.montarResumoMensal(usuario.salarioEmCentavos, mes, ano, totalEntradas, totalSaidas, valorGuardado);
  }

  // Query única de entradas/saidas do mês, reaproveitada por mensal() e calcularSobraDoMes()
  // Recebe o client (normal ou `tx`) pra poder rodar dentro da mesma transação de quem chamou
  private async buscarTotaisDoMes(
    cliente: ClientePrisma,
    usuarioId: string,
    mes: number,
    ano: number,
  ): Promise<{ totalEntradas: number; totalSaidas: number }> {
    const intervalo = intervaloDoMes(mes, ano);
    const somas = await cliente.lancamento.groupBy({
      by: ['tipo'],
      where: { usuarioId, data: { gte: intervalo.inicio, lt: intervalo.fim } },
      _sum: { valorEmCentavos: true },
    });

    let totalEntradas = 0;
    let totalSaidas = 0;
    for (const soma of somas) {
      const valor = soma._sum.valorEmCentavos || 0;
      if (soma.tipo === 'ENTRADA') {
        totalEntradas = valor;
      } else {
        totalSaidas = valor;
      }
    }
    return { totalEntradas, totalSaidas };
  }

  // Sobra (entradas - saidas) do mês, usada pra limitar o valor guardado manual e os aportes da Meta
  private async calcularSobraDoMes(cliente: ClientePrisma, usuarioId: string, mes: number, ano: number): Promise<number> {
    const { totalEntradas, totalSaidas } = await this.buscarTotaisDoMes(cliente, usuarioId, mes, ano);
    return totalEntradas - totalSaidas;
  }

  // Sobra do mês + valor guardado manual do mês, a parte que o aporte da Meta precisa pra calcular o disponível
  async sobraEValorGuardadoDoMes(
    cliente: ClientePrisma,
    usuarioId: string,
    mes: number,
    ano: number,
  ): Promise<{ sobra: number; valorGuardadoEmCentavos: number }> {
    const sobra = await this.calcularSobraDoMes(cliente, usuarioId, mes, ano);
    const valorGuardado = await cliente.valorGuardado.findUnique({
      where: { usuarioId_mes_ano: { usuarioId, mes, ano } },
    });
    let valorGuardadoEmCentavos = 0;
    if (valorGuardado) {
      valorGuardadoEmCentavos = valorGuardado.valorEmCentavos;
    }
    return { sobra, valorGuardadoEmCentavos };
  }

  // Soma os aportes/retiradas da Meta feitos dentro do mês informado (retirada já vem negativa)
  async somaAportesMetaDoMes(
    cliente: ClientePrisma,
    usuarioId: string,
    mes: number,
    ano: number,
  ): Promise<number> {
    const intervalo = intervaloDoMes(mes, ano);
    const soma = await cliente.aporteMeta.aggregate({
      where: { usuarioId, criadoEm: { gte: intervalo.inicio, lt: intervalo.fim } },
      _sum: { valorEmCentavos: true },
    });
    return soma._sum.valorEmCentavos || 0;
  }

  // RN07: registra/substitui o valor guardado do mês do usuário logado e devolve o resumo atualizado
  // Regra extra: o valor guardado manual + os aportes da Meta no mês corrente real não podem passar da sobra do mês
  // Tudo (leitura da sobra/aportes + escrita do valor guardado) roda numa transação serializable:
  // assim, mesmo com chamadas concorrentes, o Postgres nunca deixa duas delas "verem" o mesmo saldo disponível duas vezes
  async registrarValorGuardado(usuarioId: string, mes: number, ano: number, valorEmCentavos: number) {
    this.validarAno(ano);
    const hoje = new Date();
    const mesAtualReal = hoje.getUTCMonth() + 1;
    const anoAtualReal = hoje.getUTCFullYear();

    await comRetentativa(() =>
      this.prisma.$transaction(
        async (tx) => {
          const sobra = await this.calcularSobraDoMes(tx, usuarioId, mes, ano);

          let limite = sobra;
          if (mes === mesAtualReal && ano === anoAtualReal) {
            const somaAportesMeta = await this.somaAportesMetaDoMes(tx, usuarioId, mes, ano);
            limite = sobra - somaAportesMeta;
          }
          if (limite < 0) {
            limite = 0;
          }
          if (valorEmCentavos > limite) {
            throw new ExcecaoApi(400, 'VALIDACAO_FALHOU', [
              { campo: 'valorEmCentavos', mensagem: MENSAGENS_CAMPO.valorAcimaDaSobra },
            ]);
          }

          await tx.valorGuardado.upsert({
            where: { usuarioId_mes_ano: { usuarioId, mes, ano } },
            create: { usuarioId, mes, ano, valorEmCentavos },
            update: { valorEmCentavos },
          });
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      ),
    );
    return this.mensal(usuarioId, mes, ano);
  }

  // Monta o card "Sobra do mês" (automático) e o card "Guarde 30%" (manual), um não interfere no outro
  private montarResumoMensal(
    salario: number,
    mes: number,
    ano: number,
    totalEntradas: number,
    totalSaidas: number,
    valorGuardado: { valorEmCentavos: number } | null,
  ) {
    const sobra = totalEntradas - totalSaidas;
    const valorSugerido = calcularValorSugerido(salario);

    let valorGuardadoEmCentavos = 0;
    if (valorGuardado) {
      valorGuardadoEmCentavos = valorGuardado.valorEmCentavos;
    }

    return {
      mes,
      ano,
      totalEntradas,
      totalSaidas,
      sobra,
      salario,
      valorSugerido,
      percentualGuardado: calcularPercentualGuardado(sobra, salario),
      situacao: definirSituacaoSobra(sobra, valorSugerido),
      valorGuardadoEmCentavos,
      percentualGuardadoManual: calcularPercentualGuardado(valorGuardadoEmCentavos, salario),
      situacaoGuardado: definirSituacaoSobra(valorGuardadoEmCentavos, valorSugerido),
    };
  }

  // RN06: sempre os 12 meses, meses sem lançamento vêm com 0
  async anual(usuarioId: string, ano: number) {
    this.validarAno(ano);
    const intervalo = intervaloDoAno(ano);
    const lancamentos = await this.prisma.lancamento.findMany({
      where: { usuarioId, data: { gte: intervalo.inicio, lt: intervalo.fim } },
      select: { tipo: true, valorEmCentavos: true, data: true },
    });
    const meses = agruparPorMes(lancamentos);

    // RN07: busca os 12 meses de valor guardado de uma vez só, sempre filtrado pelo usuário logado
    const valoresGuardados = await this.prisma.valorGuardado.findMany({
      where: { usuarioId, ano },
      select: { mes: true, valorEmCentavos: true },
    });
    const valorGuardadoPorMes = new Map<number, number>();
    for (const valorGuardado of valoresGuardados) {
      valorGuardadoPorMes.set(valorGuardado.mes, valorGuardado.valorEmCentavos);
    }

    const mesesComValorGuardado = [];
    for (const mes of meses) {
      const valorGuardadoEmCentavos = valorGuardadoPorMes.get(mes.mes) || 0;
      mesesComValorGuardado.push({ ...mes, valorGuardadoEmCentavos });
    }

    const total = { entradas: 0, saidas: 0, sobra: 0, valorGuardadoEmCentavos: 0 };
    for (const mes of mesesComValorGuardado) {
      total.entradas = total.entradas + mes.entradas;
      total.saidas = total.saidas + mes.saidas;
      total.valorGuardadoEmCentavos = total.valorGuardadoEmCentavos + mes.valorGuardadoEmCentavos;
    }
    total.sobra = total.entradas - total.saidas;

    return { ano, meses: mesesComValorGuardado, total };
  }

  // Totais dos últimos N anos, terminando no ano atual, em ordem crescente
  async comparativoAnos(usuarioId: string, quantidade: number) {
    const anoAtual = new Date().getUTCFullYear();
    const resultado = [];
    for (let ano = anoAtual - quantidade + 1; ano <= anoAtual; ano++) {
      const resumo = await this.anual(usuarioId, ano);
      // Só os campos que TotalAnoDto declara, pra não vazar campos novos de anual() sem decisão explícita
      resultado.push({
        ano,
        entradas: resumo.total.entradas,
        saidas: resumo.total.saidas,
        sobra: resumo.total.sobra,
      });
    }
    return resultado;
  }

  // Só categorias com valor > 0, do maior para o menor (RN01)
  async porCategoria(usuarioId: string, mes: number, ano: number, tipo: TipoLancamento) {
    this.validarAno(ano);
    const intervalo = intervaloDoMes(mes, ano);
    const somas = await this.prisma.lancamento.groupBy({
      by: ['categoriaId'],
      where: { usuarioId, tipo, data: { gte: intervalo.inicio, lt: intervalo.fim } },
      _sum: { valorEmCentavos: true },
      orderBy: { _sum: { valorEmCentavos: 'desc' } },
    });

    const categorias = await this.prisma.categoria.findMany({
      where: { id: { in: somas.map((soma) => soma.categoriaId) } },
    });

    const resultado = [];
    for (const soma of somas) {
      const total = soma._sum.valorEmCentavos || 0;
      if (total <= 0) {
        continue;
      }
      const categoria = categorias.find((item) => item.id === soma.categoriaId);
      if (categoria) {
        resultado.push({ categoria: mapearCategoria(categoria), totalEmCentavos: total });
      }
    }
    return resultado;
  }

  // Sobra de cada mês desde "inicio" até o mês de "hoje", incluindo os dois (usado na Tarefa 10 - meta)
  async sobrasMensaisDesde(usuarioId: string, inicio: Date, hoje: Date): Promise<number[]> {
    const primeiroDia = new Date(Date.UTC(inicio.getUTCFullYear(), inicio.getUTCMonth(), 1));
    const fim = new Date(Date.UTC(hoje.getUTCFullYear(), hoje.getUTCMonth() + 1, 1));
    const lancamentos = await this.prisma.lancamento.findMany({
      where: { usuarioId, data: { gte: primeiroDia, lt: fim } },
      select: { tipo: true, valorEmCentavos: true, data: true },
    });

    const sobrasPorChave = new Map<string, number>();
    for (const lancamento of lancamentos) {
      const chave = `${lancamento.data.getUTCFullYear()}-${lancamento.data.getUTCMonth()}`;
      let atual = sobrasPorChave.get(chave) || 0;
      if (lancamento.tipo === 'ENTRADA') {
        atual = atual + lancamento.valorEmCentavos;
      } else {
        atual = atual - lancamento.valorEmCentavos;
      }
      sobrasPorChave.set(chave, atual);
    }
    return Array.from(sobrasPorChave.values());
  }
}
