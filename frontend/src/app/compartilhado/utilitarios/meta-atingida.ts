import { Meta } from '../../nucleo/modelos';

// Detecta a transição false → true de "atingida", para mostrar o toast e a animação só uma vez.
export function houveMetaAtingidaAgora(estavaAtingidaAntes: boolean, metaRecarregada: Meta | null): boolean {
  if (!metaRecarregada) {
    return false;
  }
  if (metaRecarregada.atingida && !estavaAtingidaAntes) {
    return true;
  }
  return false;
}
