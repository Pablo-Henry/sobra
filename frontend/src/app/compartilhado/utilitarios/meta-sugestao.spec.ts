import { Meta } from '../../nucleo/modelos';
import { calcularTextoSugestaoMensalMeta } from './meta-sugestao';

function meta(parcial: Partial<Meta>): Meta {
  return {
    id: '1',
    nome: 'Viagem',
    valorAlvoEmCentavos: 1000000,
    prazo: null,
    valorAcumuladoEmCentavos: 0,
    progresso: 0,
    atingida: false,
    criadoEm: '2026-01-01T00:00:00.000Z',
    ...parcial,
  };
}

describe('meta-sugestao', () => {
  it('sem meta: nenhum texto', () => {
    expect(calcularTextoSugestaoMensalMeta(null, new Date(2026, 0, 15))).toBe('');
  });

  it('sem prazo definido: nenhum texto', () => {
    expect(calcularTextoSugestaoMensalMeta(meta({ prazo: null }), new Date(2026, 0, 15))).toBe('');
  });

  it('meta já atingida: nenhum texto, mesmo com prazo', () => {
    const resultado = calcularTextoSugestaoMensalMeta(
      meta({ prazo: '2026-06-01', atingida: true, valorAcumuladoEmCentavos: 1000000 }),
      new Date(2026, 0, 15),
    );
    expect(resultado).toBe('');
  });

  it('valor faltante zero ou negativo: nenhum texto mesmo se atingida não foi marcada', () => {
    const resultado = calcularTextoSugestaoMensalMeta(
      meta({ prazo: '2026-06-01', atingida: false, valorAcumuladoEmCentavos: 1000000 }),
      new Date(2026, 0, 15),
    );
    expect(resultado).toBe('');
  });

  it('caso intermediário: divide o valor que falta pelos meses restantes (arredondado pra cima)', () => {
    // 15/jan até 20/mar: 64 dias reais ÷ 30,44 ≈ 2,1, arredonda pra 3 meses.
    const resultado = calcularTextoSugestaoMensalMeta(
      meta({ prazo: '2026-03-20', valorAlvoEmCentavos: 300000, valorAcumuladoEmCentavos: 0 }),
      new Date(2026, 0, 15),
    );
    expect(resultado).toContain('1.000,00');
    expect(resultado).toContain('20/03/2026');
  });

  it('virada de mês (31/jan até 01/mar): são só 29 dias reais, não deve contar 2 meses', () => {
    // Antes da correção, "mês de calendário" dava mar(2) - jan(0) = 2 meses aqui, o que
    // fazia o valor por mês sair pela metade do necessário. Com dias reais (29 ÷ 30,44),
    // o arredondamento pra cima dá 1 mês, então o valor por mês deve ser o valor cheio.
    const resultado = calcularTextoSugestaoMensalMeta(
      meta({ prazo: '2026-03-01', valorAlvoEmCentavos: 100000, valorAcumuladoEmCentavos: 0 }),
      new Date(2026, 0, 31),
    );
    expect(resultado).toContain('1.000,00');
    expect(resultado).not.toContain('500,00');
  });

  it('prazo neste mesmo mês: meses restantes fica em 1, não zero', () => {
    const resultado = calcularTextoSugestaoMensalMeta(
      meta({ prazo: '2026-01-20', valorAlvoEmCentavos: 100000, valorAcumuladoEmCentavos: 0 }),
      new Date(2026, 0, 15),
    );
    expect(resultado).toContain('1.000,00');
  });

  it('prazo já passou: mostra o valor total que falta, sem dividir por mês', () => {
    const resultado = calcularTextoSugestaoMensalMeta(
      meta({ prazo: '2026-01-10', valorAlvoEmCentavos: 100000, valorAcumuladoEmCentavos: 40000 }),
      new Date(2026, 0, 15),
    );
    expect(resultado).toContain('Guarde');
    expect(resultado).toContain('600,00');
    expect(resultado).toContain('10/01/2026');
  });
});
