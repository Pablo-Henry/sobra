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
