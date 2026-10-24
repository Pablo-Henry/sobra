import { ResumoMensal } from '../../nucleo/modelos';
import {
  calcularClasseBarraGuarde30,
  calcularPercentualGuarde30,
  calcularTextoAlertaSobra,
  calcularTextoIncentivoSobra,
} from './guarde-30';

function resumo(parcial: Partial<ResumoMensal>): ResumoMensal {
  return {
    mes: 10,
    ano: 2026,
    totalEntradas: 0,
    totalSaidas: 0,
    sobra: 0,
    salario: 500000,
    valorSugerido: 150000,
    percentualGuardado: 0,
    situacao: 'ABAIXO_DA_META',
    valorGuardadoEmCentavos: 0,
    percentualGuardadoManual: 0,
    situacaoGuardado: 'ABAIXO_DA_META',
    ...parcial,
  };
}

describe('guarde-30', () => {
  it('percentual: sem resumo é 0', () => {
    expect(calcularPercentualGuarde30(null)).toBe(0);
  });

  it('percentual: nunca fica negativo', () => {
    expect(calcularPercentualGuarde30(resumo({ valorGuardadoEmCentavos: -10, valorSugerido: 150000 }))).toBe(0);
  });

  it('percentual: fica limitado em 100 mesmo quando o valor guardado ultrapassa o sugerido', () => {
    expect(calcularPercentualGuarde30(resumo({ valorGuardadoEmCentavos: 300000, valorSugerido: 150000 }))).toBe(100);
  });

  it('percentual: caso intermediário usa valorGuardado ÷ valorSugerido, não o salário', () => {
    expect(calcularPercentualGuarde30(resumo({ valorGuardadoEmCentavos: 75000, valorSugerido: 150000 }))).toBe(50);
  });

  it('percentual: exatamente o valor sugerido dá 100, sem passar disso', () => {
    expect(calcularPercentualGuarde30(resumo({ valorGuardadoEmCentavos: 150000, valorSugerido: 150000 }))).toBe(100);
  });

  it('percentual: valorSugerido zero e nada guardado dá 0 (evita divisão por zero)', () => {
    expect(calcularPercentualGuarde30(resumo({ valorGuardadoEmCentavos: 0, valorSugerido: 0 }))).toBe(0);
  });

  it('percentual: valorSugerido zero mas já guardou algo dá 100 (barra cheia)', () => {
    expect(calcularPercentualGuarde30(resumo({ valorGuardadoEmCentavos: 5000, valorSugerido: 0 }))).toBe(100);
  });

  it('classe da barra: perigo quando a situação do valor guardado é negativa', () => {
    expect(calcularClasseBarraGuarde30(resumo({ situacaoGuardado: 'NEGATIVA' }))).toBe('barra-progresso--perigo');
  });

  it('classe da barra: alerta quando está abaixo da meta (RN04)', () => {
    expect(calcularClasseBarraGuarde30(resumo({ situacaoGuardado: 'ABAIXO_DA_META' }))).toBe('barra-progresso--alerta');
  });

  it('classe da barra: nenhuma classe extra quando a meta de 30% foi atingida', () => {
    expect(calcularClasseBarraGuarde30(resumo({ situacaoGuardado: 'META_ATINGIDA' }))).toBe('');
  });

  it('alerta: texto de abaixo da meta mostra quanto falta para guardar (§10.4)', () => {
    const texto = calcularTextoAlertaSobra(
      resumo({ situacaoGuardado: 'ABAIXO_DA_META', valorGuardadoEmCentavos: 30000, valorSugerido: 150000 }),
    );
    expect(texto).toContain('Faltam');
    expect(texto).toContain('1.200,00');
  });

  it('alerta: nenhum texto quando a meta de 30% foi atingida', () => {
    expect(calcularTextoAlertaSobra(resumo({ situacaoGuardado: 'META_ATINGIDA' }))).toBe('');
  });

  it('alerta: nenhum texto quando a situação do valor guardado é negativa (caso inatingível)', () => {
    expect(calcularTextoAlertaSobra(resumo({ situacaoGuardado: 'NEGATIVA' }))).toBe('');
  });

  it('incentivo: sem resumo é vazio', () => {
    expect(calcularTextoIncentivoSobra(null)).toBe('');
  });

  it('incentivo: vazio quando ainda está abaixo da meta', () => {
    expect(calcularTextoIncentivoSobra(resumo({ situacaoGuardado: 'ABAIXO_DA_META' }))).toBe('');
  });

  it('incentivo: parabeniza com o valor guardado manualmente quando a meta de 30% foi atingida', () => {
    const texto = calcularTextoIncentivoSobra(
      resumo({ situacaoGuardado: 'META_ATINGIDA', valorGuardadoEmCentavos: 180000 }),
    );
    expect(texto).toContain('Parabéns');
    expect(texto).toContain('1.800,00');
  });
});
