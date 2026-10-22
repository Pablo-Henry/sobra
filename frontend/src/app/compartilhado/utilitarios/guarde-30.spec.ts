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
    ...parcial,
  };
}

describe('guarde-30', () => {
  it('percentual: sem resumo é 0', () => {
    expect(calcularPercentualGuarde30(null)).toBe(0);
  });

  it('percentual: sobra negativa fica em 0, nunca negativo', () => {
    expect(calcularPercentualGuarde30(resumo({ sobra: -1000 }))).toBe(0);
  });

  it('percentual: sobra acima do sugerido fica limitado em 100', () => {
    expect(calcularPercentualGuarde30(resumo({ sobra: 999999, valorSugerido: 150000 }))).toBe(100);
  });

  it('percentual: calcula a razão sobra/valorSugerido', () => {
    expect(calcularPercentualGuarde30(resumo({ sobra: 75000, valorSugerido: 150000 }))).toBe(50);
  });

  it('classe da barra: perigo quando a sobra é negativa (RN04)', () => {
    expect(calcularClasseBarraGuarde30(resumo({ situacao: 'NEGATIVA' }))).toBe('barra-progresso--perigo');
  });

  it('classe da barra: alerta quando está abaixo da meta (RN04)', () => {
    expect(calcularClasseBarraGuarde30(resumo({ situacao: 'ABAIXO_DA_META' }))).toBe('barra-progresso--alerta');
  });

  it('classe da barra: nenhuma classe extra quando a meta de 30% foi atingida', () => {
    expect(calcularClasseBarraGuarde30(resumo({ situacao: 'META_ATINGIDA' }))).toBe('');
  });

  it('alerta: texto de sobra negativa usa o valor em módulo (§10.4)', () => {
    const texto = calcularTextoAlertaSobra(resumo({ situacao: 'NEGATIVA', sobra: -45090 }));
    expect(texto).toContain('gastou');
    expect(texto).toContain('450,90');
  });

  it('alerta: texto de abaixo da meta mostra quanto falta (§10.4)', () => {
    const texto = calcularTextoAlertaSobra(resumo({ situacao: 'ABAIXO_DA_META', sobra: 30000, valorSugerido: 150000 }));
    expect(texto).toContain('Faltam');
    expect(texto).toContain('1.200,00');
  });

  it('alerta: nenhum texto quando a meta de 30% foi atingida', () => {
    expect(calcularTextoAlertaSobra(resumo({ situacao: 'META_ATINGIDA' }))).toBe('');
  });

  it('incentivo: sem resumo é vazio', () => {
    expect(calcularTextoIncentivoSobra(null)).toBe('');
  });

  it('incentivo: vazio quando a sobra está negativa', () => {
    expect(calcularTextoIncentivoSobra(resumo({ situacao: 'NEGATIVA' }))).toBe('');
  });

  it('incentivo: vazio quando ainda está abaixo da meta', () => {
    expect(calcularTextoIncentivoSobra(resumo({ situacao: 'ABAIXO_DA_META' }))).toBe('');
  });

  it('incentivo: parabeniza com o valor guardado quando a meta de 30% foi atingida', () => {
    const texto = calcularTextoIncentivoSobra(resumo({ situacao: 'META_ATINGIDA', sobra: 180000 }));
    expect(texto).toContain('Parabéns');
    expect(texto).toContain('1.800,00');
  });
});
