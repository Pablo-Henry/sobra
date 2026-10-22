// Converte reais (número com casas decimais) para centavos, sem erro de ponto flutuante.
export function reaisParaCentavos(reais: number): number {
  return Math.round(reais * 100);
}

// Converte centavos (inteiro) de volta para reais.
export function centavosParaReais(centavos: number): number {
  return centavos / 100;
}

const formatadorBrl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

// Mostra centavos como reais formatados, ex: 123456 vira "R$ 1.234,56".
// Usada fora de templates (ex: dentro de animações GSAP), onde a pipe moedaBrl não dá.
export function formatarBrl(centavos: number): string {
  return formatadorBrl.format(centavos / 100);
}
