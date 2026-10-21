import { validarCpf } from './cpf';

describe('validarCpf', () => {
  it('aceita CPFs válidos com e sem máscara', () => {
    expect(validarCpf('52998224725')).toBe(true);
    expect(validarCpf('529.982.247-25')).toBe(true);
    expect(validarCpf('11144477735')).toBe(true);
  });
  it('rejeita dígito verificador errado', () => {
    expect(validarCpf('52998224724')).toBe(false);
    expect(validarCpf('11144477736')).toBe(false);
  });
  it('rejeita sequências repetidas', () => {
    expect(validarCpf('11111111111')).toBe(false);
    expect(validarCpf('00000000000')).toBe(false);
  });
  it('rejeita tamanho errado', () => {
    expect(validarCpf('5299822472')).toBe(false);
    expect(validarCpf('')).toBe(false);
  });
});
