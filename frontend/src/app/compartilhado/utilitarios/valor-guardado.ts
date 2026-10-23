import { SituacaoSobra } from '../../nucleo/modelos';

// Decide qual toast mostrar depois de registrar/editar o valor guardado do mês
// (PUT /resumos/mensal/guardado). O back não manda "atingidaAgora" aqui, então
// comparamos a situação antes e depois da chamada.
export type TipoToastValorGuardado = 'celebracao' | 'simples';

export function obterTipoToastValorGuardado(
  situacaoAntes: SituacaoSobra,
  situacaoDepois: SituacaoSobra,
): TipoToastValorGuardado {
  if (situacaoDepois === 'META_ATINGIDA' && situacaoAntes !== 'META_ATINGIDA') {
    return 'celebracao';
  }
  return 'simples';
}

// Rótulo do botão do card "Guarde 30%": registrar na primeira vez, editar quando já há valor no mês.
export function obterRotuloBotaoValorGuardado(valorGuardadoEmCentavos: number): string {
  if (valorGuardadoEmCentavos > 0) {
    return 'Editar valor guardado';
  }
  return 'Registrar valor guardado';
}
