import { AbstractControl, ValidationErrors } from '@angular/forms';
import { REGEX_NOME } from '../utilitarios/regras';

export function nomeValidador(controle: AbstractControl): ValidationErrors | null {
  const valor = controle.value;
  if (!valor) {
    return null;
  }
  if (REGEX_NOME.test(String(valor))) {
    return null;
  }
  return { nome: true };
}
