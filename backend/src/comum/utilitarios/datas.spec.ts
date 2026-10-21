import { calcularIdade, intervaloDoMes, paraDataIso } from './datas';

describe('datas', () => {
  it('calcula idade considerando se já fez aniversário', () => {
    const hoje = new Date(Date.UTC(2026, 9, 21));
    expect(calcularIdade(new Date(Date.UTC(1998, 3, 15)), hoje)).toBe(28);
    expect(calcularIdade(new Date(Date.UTC(1998, 11, 15)), hoje)).toBe(27);
    expect(calcularIdade(new Date(Date.UTC(1998, 9, 21)), hoje)).toBe(28);
  });
  it('intervalo do mês com fim exclusivo', () => {
    const intervalo = intervaloDoMes(12, 2026);
    expect(paraDataIso(intervalo.inicio)).toBe('2026-12-01');
    expect(paraDataIso(intervalo.fim)).toBe('2027-01-01');
  });
});
