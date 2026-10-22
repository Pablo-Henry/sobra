import { AbstractControl, ValidationErrors } from '@angular/forms';
import { REGEX_SENHA } from '../utilitarios/regras';

export function senhaForteValidador(controle: AbstractControl): ValidationErrors | null {
  const valor = controle.value;
  if (!valor) {
    return null;
  }
  if (REGEX_SENHA.test(String(valor))) {
    return null;
  }
  return { senhaForte: true };
}
