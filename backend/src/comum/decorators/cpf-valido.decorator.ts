import { registerDecorator, ValidationOptions } from 'class-validator';
import { validarCpf } from '../validadores/cpf';

export function CpfValido(opcoes?: ValidationOptions) {
  return function (objeto: object, nomePropriedade: string) {
    registerDecorator({
      name: 'cpfValido',
      target: objeto.constructor,
      propertyName: nomePropriedade,
      options: opcoes,
      validator: {
        validate(valor: unknown) {
          return typeof valor === 'string' && validarCpf(valor);
        },
      },
    });
  };
}
