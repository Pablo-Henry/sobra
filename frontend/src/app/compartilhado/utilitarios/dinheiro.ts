// Converte reais (número com casas decimais) para centavos, sem erro de ponto flutuante.
export function reaisParaCentavos(reais: number): number {
  return Math.round(reais * 100);
}

// Converte centavos (inteiro) de volta para reais.
export function centavosParaReais(centavos: number): number {
  return centavos / 100;
}
