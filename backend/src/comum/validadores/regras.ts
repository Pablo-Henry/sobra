export const REGEX_NOME = /^[A-Za-zÀ-ÖØ-öø-ÿ ]{3,100}$/;
export const REGEX_EMAIL = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
export const REGEX_SENHA = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d\s])\S{8,16}$/;
export const REGEX_CARACTERES_PROIBIDOS = /[<>{}\\]|javascript:/i;

// Fixo: 10 dígitos. Celular: 11 dígitos com o 3º igual a 9. DDD de 11 a 99.
export function telefoneValido(digitos: string): boolean {
  if (!/^\d{10,11}$/.test(digitos)) {
    return false;
  }
  const ddd = Number(digitos.substring(0, 2));
  if (ddd < 11) {
    return false;
  }
  if (digitos.length === 11 && digitos[2] !== '9') {
    return false;
  }
  return true;
}
