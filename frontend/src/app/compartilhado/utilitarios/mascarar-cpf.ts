// Esconde os primeiros 3 e os últimos 2 dígitos do CPF, só para exibição.
// O valor de verdade (sem máscara) continua intacto no back-end.
export function mascararCpf(cpf: string): string {
  return `***.${cpf.substring(3, 6)}.${cpf.substring(6, 9)}-**`;
}
