import {
  agruparPorMes,
  calcularPercentualGuardado,
  calcularProgressoDoValor,
  calcularProgressoMeta,
  calcularValorSugerido,
  definirSituacaoSobra,
} from './calculos-resumo';

describe('calculos-resumo', () => {
  it('30% do salário arredondado para o centavo', () => {
    expect(calcularValorSugerido(500000)).toBe(150000);
    expect(calcularValorSugerido(333333)).toBe(100000);
  });

  it('situação da sobra nos limites', () => {
    expect(definirSituacaoSobra(-1, 150000)).toBe('NEGATIVA');
    expect(definirSituacaoSobra(0, 150000)).toBe('ABAIXO_DA_META');
    expect(definirSituacaoSobra(149999, 150000)).toBe('ABAIXO_DA_META');
    expect(definirSituacaoSobra(150000, 150000)).toBe('META_ATINGIDA');
  });

  it('percentual guardado com 1 casa decimal', () => {
    expect(calcularPercentualGuardado(139000, 500000)).toBe(27.8);
    expect(calcularPercentualGuardado(-50000, 500000)).toBe(-10);
  });

  it('agrupa por mês e preenche meses vazios com zero', () => {
    const meses = agruparPorMes([
      { tipo: 'ENTRADA', valorEmCentavos: 500000, data: new Date(Date.UTC(2026, 0, 5)) },
      { tipo: 'SAIDA', valorEmCentavos: 120000, data: new Date(Date.UTC(2026, 0, 10)) },
      { tipo: 'SAIDA', valorEmCentavos: 30000, data: new Date(Date.UTC(2026, 2, 1)) },
    ]);
    expect(meses.length).toBe(12);
    expect(meses[0]).toEqual({ mes: 1, entradas: 500000, saidas: 120000, sobra: 380000 });
    expect(meses[1]).toEqual({ mes: 2, entradas: 0, saidas: 0, sobra: 0 });
    expect(meses[2].sobra).toBe(-30000);
  });

  it('progresso da meta ignora sobras negativas e limita a 100%', () => {
    expect(calcularProgressoMeta([100000, -50000, 260000], 500000)).toEqual({
      valorAcumulado: 360000,
      progresso: 72,
      atingida: false,
    });
    expect(calcularProgressoMeta([600000], 500000)).toEqual({
      valorAcumulado: 600000,
      progresso: 100,
      atingida: true,
    });
  });

  it('progresso do valor acumulado (aporte manual) limita entre 0 e 100', () => {
    expect(calcularProgressoDoValor(0, 500000)).toEqual({ progresso: 0, atingida: false });
    expect(calcularProgressoDoValor(250000, 500000)).toEqual({ progresso: 50, atingida: false });
    expect(calcularProgressoDoValor(500000, 500000)).toEqual({ progresso: 100, atingida: true });
    expect(calcularProgressoDoValor(900000, 500000)).toEqual({ progresso: 100, atingida: true });
  });
});
