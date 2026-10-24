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

const UM_DIA_EM_MILISSEGUNDOS = 1000 * 60 * 60 * 24;
// Dias médios por mês (365,25 / 12), usado pra converter dias restantes em meses.
const MEDIA_DE_DIAS_POR_MES = 30.44;

// Quantos dias faltam até o prazo (pode dar negativo se o prazo já passou).
function calcularDiasRestantes(hoje: Date, prazo: Date): number {
  return Math.ceil((prazo.getTime() - hoje.getTime()) / UM_DIA_EM_MILISSEGUNDOS);
}

// Converte dias restantes em meses, sempre arredondado pra cima e nunca menor que 1.
// Importante: a conta é feita por DIAS reais (não por "mês de calendário" tipo
// mes-do-prazo menos mes-de-hoje), porque essa outra conta erra feio perto de virada
// de mês: hoje=31/jan e prazo=01/mar são só 29 dias (quase 1 mês), mas "mar - jan" por
// índice de mês dava 2 — fazendo a sugestão de valor por mês ficar pela metade do real.
function calcularMesesRestantes(diasRestantes: number): number {
  const mesesRestantes = Math.ceil(diasRestantes / MEDIA_DE_DIAS_POR_MES);
  if (mesesRestantes < 1) {
    return 1;
  }
  return mesesRestantes;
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
  const diasRestantes = calcularDiasRestantes(hoje, dataIsoParaDate(meta.prazo));
  // Prazo já passou: não dá pra dividir por mês, mostra o valor total que falta.
  if (diasRestantes <= 0) {
    return formatarMensagem(MENSAGENS.sugestoes.guardarRestanteMeta, {
      valor: formatarBrl(valorFaltante),
      prazo: prazoFormatado,
    });
  }
  const mesesRestantes = calcularMesesRestantes(diasRestantes);
  const valorPorMes = Math.ceil(valorFaltante / mesesRestantes);
  return formatarMensagem(MENSAGENS.sugestoes.guardarPorMesMeta, {
    valor: formatarBrl(valorPorMes),
    prazo: prazoFormatado,
  });
}
