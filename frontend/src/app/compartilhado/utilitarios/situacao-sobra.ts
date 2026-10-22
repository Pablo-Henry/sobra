import { SituacaoSobra } from '../../nucleo/modelos';

const PERCENTUAL_SUGERIDO = 0.3;

// 30% do salário: valor sugerido de quanto guardar por mês (RN03).
export function calcularValorSugerido(salarioEmCentavos: number): number {
  return Math.round(salarioEmCentavos * PERCENTUAL_SUGERIDO);
}

// Decide a cor e o texto do badge de sobra (RN04). Cópia da Tarefa 8 (backend/src/resumos/calculos-resumo.ts).
export function definirSituacaoSobra(sobra: number, valorSugerido: number): SituacaoSobra {
  if (sobra < 0) {
    return 'NEGATIVA';
  }
  if (sobra < valorSugerido) {
    return 'ABAIXO_DA_META';
  }
  return 'META_ATINGIDA';
}
