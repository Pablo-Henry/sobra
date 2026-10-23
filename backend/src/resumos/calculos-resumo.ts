import { TipoLancamento } from '../generated/prisma/client';

export type SituacaoSobra = 'NEGATIVA' | 'ABAIXO_DA_META' | 'META_ATINGIDA';

export interface LancamentoResumido {
  tipo: TipoLancamento;
  valorEmCentavos: number;
  data: Date;
}

export interface TotalMes {
  mes: number;
  entradas: number;
  saidas: number;
  sobra: number;
}

const PERCENTUAL_SUGERIDO = 0.3;

export function calcularValorSugerido(salarioEmCentavos: number): number {
  return Math.round(salarioEmCentavos * PERCENTUAL_SUGERIDO);
}

// Decide a cor e o texto do badge de sobra (RN04)
export function definirSituacaoSobra(sobra: number, valorSugerido: number): SituacaoSobra {
  if (sobra < 0) {
    return 'NEGATIVA';
  }
  if (sobra < valorSugerido) {
    return 'ABAIXO_DA_META';
  }
  return 'META_ATINGIDA';
}

export function calcularPercentualGuardado(sobra: number, salario: number): number {
  if (salario <= 0) {
    return 0;
  }
  return Math.round((sobra / salario) * 1000) / 10;
}

export function agruparPorMes(lancamentos: LancamentoResumido[]): TotalMes[] {
  const meses: TotalMes[] = [];
  for (let numero = 1; numero <= 12; numero++) {
    meses.push({ mes: numero, entradas: 0, saidas: 0, sobra: 0 });
  }
  for (const lancamento of lancamentos) {
    const mes = meses[lancamento.data.getUTCMonth()];
    if (lancamento.tipo === 'ENTRADA') {
      mes.entradas = mes.entradas + lancamento.valorEmCentavos;
    } else {
      mes.saidas = mes.saidas + lancamento.valorEmCentavos;
    }
  }
  for (const mes of meses) {
    mes.sobra = mes.entradas - mes.saidas;
  }
  return meses;
}

// Progresso da meta a partir do valor acumulado já persistido (aporte manual)
export function calcularProgressoDoValor(
  valorAcumulado: number,
  valorAlvo: number,
): { progresso: number; atingida: boolean } {
  let progresso = Math.round((valorAcumulado / valorAlvo) * 1000) / 10;
  if (progresso > 100) {
    progresso = 100;
  }
  if (progresso < 0) {
    progresso = 0;
  }
  return { progresso, atingida: valorAcumulado >= valorAlvo };
}

// Soma só os meses em que sobrou dinheiro (RN05)
// Deprecated para Meta: o progresso agora vem do aporte manual (valorAcumuladoEmCentavos persistido).
// Mantida para não quebrar nada que ainda a use; ver calcularProgressoDoValor para o novo fluxo.
export function calcularProgressoMeta(
  sobrasMensais: number[],
  valorAlvo: number,
): { valorAcumulado: number; progresso: number; atingida: boolean } {
  let valorAcumulado = 0;
  for (const sobra of sobrasMensais) {
    if (sobra > 0) {
      valorAcumulado = valorAcumulado + sobra;
    }
  }
  let progresso = Math.round((valorAcumulado / valorAlvo) * 1000) / 10;
  if (progresso > 100) {
    progresso = 100;
  }
  return { valorAcumulado, progresso, atingida: valorAcumulado >= valorAlvo };
}
