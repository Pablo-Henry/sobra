import { reaisParaCentavos } from './dinheiro';

describe('dinheiro', () => {
  it('converte reais em centavos sem erro de ponto flutuante', () => {
    expect(reaisParaCentavos(19.99)).toBe(1999);
    expect(reaisParaCentavos(0.1 + 0.2)).toBe(30);
  });
});
