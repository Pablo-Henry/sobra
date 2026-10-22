import { mascararCpf } from './mascarar-cpf';

describe('mascararCpf', () => {
  it('troca os 3 primeiros e os 2 últimos dígitos por asteriscos', () => {
    expect(mascararCpf('52998224725')).toBe('***.982.247-**');
  });

  it('mantém o grupo do meio e o quase-final intactos para outro CPF', () => {
    expect(mascararCpf('11144477735')).toBe('***.444.777-**');
  });
});
