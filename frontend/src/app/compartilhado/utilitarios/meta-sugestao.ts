import { Meta } from '../../nucleo/modelos';
import { formatarBrl } from './dinheiro';
import { MENSAGENS, formatarMensagem } from '../../nucleo/mensagens';

// Transforma "YYYY-MM-DD" num Date local, sem passar pelo fuso horário (igual ao
// formatarData do Painel), e também serve pra mostrar a data formatada no texto.
function dataIsoParaDate(dataIso: string): Date {
  const [ano, mes, dia] = dataIso.split('-').map(Number);
  return new Date(ano, mes - 1, dia);
}

function formatarDataIso(dataIso: string): string {
  const [ano, mes, dia] = dataIso.split('-');
  return `${dia}/${mes}/${ano}`;
}

// Quantos meses de calendário faltam até o prazo, sempre arredondados pra cima: um
// pedaço de mês que sobra ainda conta como "mais um mês para guardar" (ex: hoje é
// 15/jan e o prazo é 20/mar, faltam 2 meses completos mais alguns dias = 3 meses).
// É uma conta por calendário (ano/mês/dia), não por quantidade exata de dias.
function calcularMesesRestantes(hoje: Date, prazo: Date): number {
  const diferencaAnos = prazo.getFullYear() - hoje.getFullYear();
  const diferencaMeses = prazo.getMonth() - hoje.getMonth();
  const diferencaDias = prazo.getDate() - hoje.getDate();
  let totalMeses = diferencaAnos * 12 + diferencaMeses;
  if (diferencaDias > 0) {
    totalMeses += 1;
  }
  return totalMeses;
}

// Texto da sugestão "guarde X por mês" pra bater a meta no prazo. Vazio quando:
// - a meta não tem prazo definido;
// - a meta já foi atingida (o card já mostra isso de outra forma);
// - por algum motivo o valor que falta já é zero ou negativo.
export function calcularTextoSugestaoMensalMeta(meta: Meta | null, hoje: Date): string {
  if (!meta || !meta.prazo) {
    return '';
  }
  if (meta.atingida) {
    return '';
  }
  const valorFaltante = meta.valorAlvoEmCentavos - meta.valorAcumuladoEmCentavos;
  if (valorFaltante <= 0) {
    return '';
  }
  const prazoFormatado = formatarDataIso(meta.prazo);
  const mesesRestantes = calcularMesesRestantes(hoje, dataIsoParaDate(meta.prazo));
  // Prazo já passou ou é "este mês": não dá pra dividir por mês, mostra o valor total que falta.
  if (mesesRestantes <= 0) {
    return formatarMensagem(MENSAGENS.sugestoes.guardarRestanteMeta, {
      valor: formatarBrl(valorFaltante),
      prazo: prazoFormatado,
    });
  }
  const valorPorMes = Math.ceil(valorFaltante / mesesRestantes);
  return formatarMensagem(MENSAGENS.sugestoes.guardarPorMesMeta, {
    valor: formatarBrl(valorPorMes),
    prazo: prazoFormatado,
  });
}
