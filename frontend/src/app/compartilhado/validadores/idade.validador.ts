import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { calcularIdade } from '../utilitarios/datas';

export function idadeValidador(minima: number, maxima: number): ValidatorFn {
  return (controle: AbstractControl): ValidationErrors | null => {
    if (!controle.value) {
      return null;
    }
    const nascimento = new Date(controle.value);
    if (isNaN(nascimento.getTime()) || nascimento > new Date()) {
      return { idade: true };
    }
    const idade = calcularIdade(nascimento, new Date());
    if (idade < minima || idade > maxima) {
      return { idade: true };
    }
    return null;
  };
}
