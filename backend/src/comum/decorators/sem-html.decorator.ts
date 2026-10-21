import { registerDecorator, ValidationOptions } from 'class-validator';
import { REGEX_CARACTERES_PROIBIDOS } from '../validadores/regras';

// Recusa textos com < > { } \ ou "javascript:" (proteção contra HTML injection)
export function SemHtml(opcoes?: ValidationOptions) {
  return function (objeto: object, nomePropriedade: string) {
    registerDecorator({
      name: 'semHtml',
      target: objeto.constructor,
      propertyName: nomePropriedade,
      options: opcoes,
      validator: {
        validate(valor: unknown) {
          if (typeof valor !== 'string') {
            return true;
          }
          return !REGEX_CARACTERES_PROIBIDOS.test(valor);
        },
      },
    });
  };
}
