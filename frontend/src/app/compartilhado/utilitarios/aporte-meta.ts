// Decide qual toast mostrar depois de um aporte manual na meta (POST /metas/aporte).
export type TipoToastAporteMeta = 'celebracao' | 'simples';

export function obterTipoToastAporteMeta(atingidaAgora: boolean): TipoToastAporteMeta {
  if (atingidaAgora) {
    return 'celebracao';
  }
  return 'simples';
}
