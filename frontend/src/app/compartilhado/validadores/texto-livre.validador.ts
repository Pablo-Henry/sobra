import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// Caracteres proibidos em texto livre (descrição, nome de categoria/meta), igual ao back-end.
const REGEX_CARACTERES_PROIBIDOS = /[<>{}`]/;
const REGEX_JAVASCRIPT = /javascript:/i;

// Valida comprimento mínimo/máximo e rejeita símbolos perigosos, como no decorator @SemHtml() do back.
export function textoLivreValidador(minimo: number, maximo: number): ValidatorFn {
  return (controle: AbstractControl): ValidationErrors | null => {
    const valor = String(controle.value ?? '').trim();
    if (!valor) {
      return null;
    }
    if (valor.length < minimo || valor.length > maximo) {
      return { textoLivre: true };
    }
    if (REGEX_CARACTERES_PROIBIDOS.test(valor) || REGEX_JAVASCRIPT.test(valor)) {
      return { textoLivre: true };
    }
    return null;
  };
}
