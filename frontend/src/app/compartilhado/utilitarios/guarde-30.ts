import { ResumoMensal } from '../../nucleo/modelos';
import { formatarBrl } from './dinheiro';
import { MENSAGENS, formatarMensagem } from '../../nucleo/mensagens';

// Percentual da barra "Guarde 30%": vem pronto do back (percentualGuardadoManual),
// mas limitamos entre 0 e 100 aqui para a barra nunca estourar visualmente.
export function calcularPercentualGuarde30(resumo: ResumoMensal | null): number {
  if (!resumo) {
    return 0;
  }
  const percentual = resumo.percentualGuardadoManual;
  if (percentual < 0) {
    return 0;
  }
  if (percentual > 100) {
    return 100;
  }
  return percentual;
}

// Classe extra da barra conforme a situação do valor guardado manualmente (RN04).
export function calcularClasseBarraGuarde30(resumo: ResumoMensal | null): string {
  if (!resumo) {
    return '';
  }
  if (resumo.situacaoGuardado === 'NEGATIVA') {
    return 'barra-progresso--perigo';
  }
  if (resumo.situacaoGuardado === 'ABAIXO_DA_META') {
    return 'barra-progresso--alerta';
  }
  return '';
}

// Alerta informativo da §10.4: só aparece quando o valor guardado ainda está abaixo dos 30%.
// NEGATIVA não ocorre na prática aqui (valorGuardadoEmCentavos nunca é negativo), mas o tipo existe.
export function calcularTextoAlertaSobra(resumo: ResumoMensal | null): string {
  if (!resumo) {
    return '';
  }
  if (resumo.situacaoGuardado === 'ABAIXO_DA_META') {
    const falta = resumo.valorSugerido - resumo.valorGuardadoEmCentavos;
    return formatarMensagem(MENSAGENS.alertas.sobraAbaixoDaMeta, { valor: formatarBrl(falta) });
  }
  return '';
}

// Mensagem de incentivo da §10.4: só aparece quando a meta de 30% já foi batida (RN04).
export function calcularTextoIncentivoSobra(resumo: ResumoMensal | null): string {
  if (!resumo || resumo.situacaoGuardado !== 'META_ATINGIDA') {
    return '';
  }
  return formatarMensagem(MENSAGENS.incentivos.metaDe30Atingida, { valor: formatarBrl(resumo.valorGuardadoEmCentavos) });
}
