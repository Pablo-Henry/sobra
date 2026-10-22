import { SituacaoSobra } from '../../nucleo/modelos';

// Texto exibido no badge da sobra, conforme RN04.
export function rotuloSituacao(situacao: SituacaoSobra): string {
  if (situacao === 'NEGATIVA') {
    return 'Você gastou mais do que ganhou';
  }
  if (situacao === 'ABAIXO_DA_META') {
    return 'Abaixo dos 30%';
  }
  return 'Meta de 30% atingida';
}
