import { MoedaBrlPipe } from './moeda-brl.pipe';

describe('MoedaBrlPipe', () => {
  it('formata centavos em reais', () => {
    const pipe = new MoedaBrlPipe();
    expect(pipe.transform(123456).replace(/\s/g, ' ')).toBe('R$ 1.234,56');
    expect(pipe.transform(-5000).replace(/\s/g, ' ')).toBe('-R$ 50,00');
  });
});
