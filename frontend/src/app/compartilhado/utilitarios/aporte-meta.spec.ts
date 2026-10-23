import { obterTipoToastAporteMeta } from './aporte-meta';

describe('aporte-meta', () => {
  it('aporte que acabou de atingir a meta mostra o toast de celebração', () => {
    expect(obterTipoToastAporteMeta(true)).toBe('celebracao');
  });

  it('aporte que não atinge (ou já tinha atingido) mostra o toast simples', () => {
    expect(obterTipoToastAporteMeta(false)).toBe('simples');
  });
});
