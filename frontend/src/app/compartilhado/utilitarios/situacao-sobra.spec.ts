import { calcularValorSugerido, definirSituacaoSobra } from './situacao-sobra';

describe('situacao-sobra', () => {
  it('valor sugerido: 30% do salário, arredondado', () => {
    expect(calcularValorSugerido(500000)).toBe(150000);
    expect(calcularValorSugerido(100001)).toBe(30000);
  });

  it('situação: sobra negativa', () => {
    expect(definirSituacaoSobra(-1, 150000)).toBe('NEGATIVA');
  });

  it('situação: sobra zero fica abaixo da meta', () => {
    expect(definirSituacaoSobra(0, 150000)).toBe('ABAIXO_DA_META');
  });

  it('situação: sobra um centavo abaixo do sugerido fica abaixo da meta', () => {
    expect(definirSituacaoSobra(149999, 150000)).toBe('ABAIXO_DA_META');
  });

  it('situação: sobra igual ou maior que o sugerido atinge a meta', () => {
    expect(definirSituacaoSobra(150000, 150000)).toBe('META_ATINGIDA');
    expect(definirSituacaoSobra(999999, 150000)).toBe('META_ATINGIDA');
  });
});
