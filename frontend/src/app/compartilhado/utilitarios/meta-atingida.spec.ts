import { Meta } from '../../nucleo/modelos';
import { houveMetaAtingidaAgora } from './meta-atingida';

function meta(parcial: Partial<Meta>): Meta {
  return {
    id: '1',
    nome: 'Viagem',
    valorAlvoEmCentavos: 10000,
    prazo: null,
    valorAcumuladoEmCentavos: 0,
    progresso: 0,
    atingida: false,
    criadoEm: '2026-01-01T00:00:00.000Z',
    ...parcial,
  };
}

describe('meta-atingida', () => {
  it('sem meta nunca é "atingida agora"', () => {
    expect(houveMetaAtingidaAgora(false, null)).toBe(false);
    expect(houveMetaAtingidaAgora(true, null)).toBe(false);
  });

  it('transição de não atingida para atingida dispara o aviso', () => {
    expect(houveMetaAtingidaAgora(false, meta({ atingida: true }))).toBe(true);
  });

  it('já estava atingida: não dispara de novo', () => {
    expect(houveMetaAtingidaAgora(true, meta({ atingida: true }))).toBe(false);
  });

  it('continua não atingida: não dispara', () => {
    expect(houveMetaAtingidaAgora(false, meta({ atingida: false }))).toBe(false);
  });
});
