import { AbstractControl, ValidationErrors } from '@angular/forms';
import { telefoneValido } from '../utilitarios/regras';

export function telefoneValidador(controle: AbstractControl): ValidationErrors | null {
  const valor = controle.value;
  if (!valor) {
    return null;
  }
  if (telefoneValido(String(valor))) {
    return null;
  }
  return { telefone: true };
}
