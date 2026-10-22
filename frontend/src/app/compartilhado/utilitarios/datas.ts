// Calcula a idade em anos completos, a partir da data de nascimento.
export function calcularIdade(nascimento: Date, referencia: Date): number {
  let idade = referencia.getFullYear() - nascimento.getFullYear();
  const aniversarioJaPassouEsteAno =
    referencia.getMonth() > nascimento.getMonth() ||
    (referencia.getMonth() === nascimento.getMonth() && referencia.getDate() >= nascimento.getDate());
  if (!aniversarioJaPassouEsteAno) {
    idade = idade - 1;
  }
  return idade;
}
