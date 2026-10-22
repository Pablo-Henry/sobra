import { AbstractControl, ValidationErrors } from '@angular/forms';

// Prazo da meta é opcional, mas se informado precisa ser uma data futura.
export function prazoMetaValidador(controle: AbstractControl): ValidationErrors | null {
  const valor = controle.value;
  if (!valor) {
    return null;
  }
  const data = new Date(`${valor}T00:00:00`);
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  if (isNaN(data.getTime()) || data <= hoje) {
    return { prazoMeta: true };
  }
  return null;
}
