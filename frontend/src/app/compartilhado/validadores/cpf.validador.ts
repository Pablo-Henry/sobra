import { AbstractControl, ValidationErrors } from '@angular/forms';
import { validarCpf } from '../utilitarios/regras';

export function cpfValidador(controle: AbstractControl): ValidationErrors | null {
  const valor = controle.value;
  if (!valor) {
    return null; // o "obrigatório" é responsabilidade do Validators.required
  }
  if (validarCpf(String(valor))) {
    return null;
  }
  return { cpf: true };
}
