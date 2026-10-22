import { ResumoMensal } from '../../nucleo/modelos';
import { formatarBrl } from './dinheiro';
import { MENSAGENS, formatarMensagem } from '../../nucleo/mensagens';

// Percentual da barra "Guarde 30%": sobra ÷ valorSugerido, limitado entre 0 e 100 (RN03).
export function calcularPercentualGuarde30(resumo: ResumoMensal | null): number {
  if (!resumo || resumo.valorSugerido <= 0) {
    return 0;
  }
  const percentual = (resumo.sobra / resumo.valorSugerido) * 100;
  if (percentual < 0) {
    return 0;
  }
  if (percentual > 100) {
    return 100;
  }
  return percentual;
}

// Classe extra da barra conforme a situação da sobra (RN04): âmbar abaixo da meta, vermelha negativa.
export function calcularClasseBarraGuarde30(resumo: ResumoMensal | null): string {
  if (!resumo) {
    return '';
  }
  if (resumo.situacao === 'NEGATIVA') {
    return 'barra-progresso--perigo';
  }
  if (resumo.situacao === 'ABAIXO_DA_META') {
    return 'barra-progresso--alerta';
  }
  return '';
}

// Alerta informativo da §10.4: só aparece com sobra negativa ou abaixo dos 30%.
export function calcularTextoAlertaSobra(resumo: ResumoMensal | null): string {
  if (!resumo) {
    return '';
  }
  if (resumo.situacao === 'NEGATIVA') {
    return formatarMensagem(MENSAGENS.alertas.sobraNegativa, { valor: formatarBrl(Math.abs(resumo.sobra)) });
  }
  if (resumo.situacao === 'ABAIXO_DA_META') {
    const falta = resumo.valorSugerido - resumo.sobra;
    return formatarMensagem(MENSAGENS.alertas.sobraAbaixoDaMeta, { valor: formatarBrl(falta) });
  }
  return '';
}

// Mensagem de incentivo da §10.4: só aparece quando a meta de 30% já foi batida (RN04).
export function calcularTextoIncentivoSobra(resumo: ResumoMensal | null): string {
  if (!resumo || resumo.situacao !== 'META_ATINGIDA') {
    return '';
  }
  return formatarMensagem(MENSAGENS.incentivos.metaDe30Atingida, { valor: formatarBrl(resumo.sobra) });
}
