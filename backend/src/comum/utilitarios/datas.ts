export function calcularIdade(dataNascimento: Date, hoje: Date): number {
  let idade = hoje.getUTCFullYear() - dataNascimento.getUTCFullYear();
  const mesAtual = hoje.getUTCMonth();
  const mesNascimento = dataNascimento.getUTCMonth();
  const aindaNaoFezAniversario =
    mesAtual < mesNascimento ||
    (mesAtual === mesNascimento && hoje.getUTCDate() < dataNascimento.getUTCDate());
  if (aindaNaoFezAniversario) {
    idade = idade - 1;
  }
  return idade;
}

export function intervaloDoMes(mes: number, ano: number): { inicio: Date; fim: Date } {
  return {
    inicio: new Date(Date.UTC(ano, mes - 1, 1)),
    fim: new Date(Date.UTC(ano, mes, 1)),
  };
}

export function intervaloDoAno(ano: number): { inicio: Date; fim: Date } {
  return {
    inicio: new Date(Date.UTC(ano, 0, 1)),
    fim: new Date(Date.UTC(ano + 1, 0, 1)),
  };
}

export function paraDataIso(data: Date): string {
  return data.toISOString().substring(0, 10);
}
