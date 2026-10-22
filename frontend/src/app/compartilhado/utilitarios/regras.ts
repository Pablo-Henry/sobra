// Regras de validação puras, copiadas da Tarefa 3 do back-end.
// O front tem sua própria cópia porque são dois projetos/runtimes separados.

export const REGEX_NOME = /^[A-Za-zÀ-ÖØ-öø-ÿ ]{3,100}$/;
export const REGEX_SENHA = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d\s])\S{8,16}$/;
export const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function calcularDigitoVerificador(base: string, pesoInicial: number): number {
  let soma = 0;
  for (let indice = 0; indice < base.length; indice++) {
    soma = soma + Number(base[indice]) * (pesoInicial - indice);
  }
  const resto = (soma * 10) % 11;
  if (resto === 10) {
    return 0;
  }
  return resto;
}

// Confere os 2 dígitos finais do CPF usando a conta oficial (módulo 11)
export function validarCpf(cpf: string): boolean {
  const digitos = cpf.replace(/\D/g, '');
  if (digitos.length !== 11) {
    return false;
  }
  if (/^(\d)\1{10}$/.test(digitos)) {
    return false;
  }
  const primeiroDigito = calcularDigitoVerificador(digitos.substring(0, 9), 10);
  if (primeiroDigito !== Number(digitos[9])) {
    return false;
  }
  const segundoDigito = calcularDigitoVerificador(digitos.substring(0, 10), 11);
  return segundoDigito === Number(digitos[10]);
}

// Telefone: 10 dígitos (fixo) ou 11 (celular, com o 3º dígito igual a 9). DDD de 11 a 99.
export function telefoneValido(telefone: string): boolean {
  const digitos = telefone.replace(/\D/g, '');
  if (digitos.length !== 10 && digitos.length !== 11) {
    return false;
  }
  const ddd = Number(digitos.substring(0, 2));
  if (ddd < 11 || ddd > 99) {
    return false;
  }
  if (digitos.length === 11 && digitos[2] !== '9') {
    return false;
  }
  return true;
}
