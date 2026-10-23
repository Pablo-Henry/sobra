import { obterRotuloBotaoValorGuardado, obterTipoToastValorGuardado } from './valor-guardado';

describe('valor-guardado', () => {
  it('toast: celebração quando acabou de atingir a meta de 30% agora', () => {
    expect(obterTipoToastValorGuardado('ABAIXO_DA_META', 'META_ATINGIDA')).toBe('celebracao');
  });

  it('toast: simples quando já estava com a meta atingida antes', () => {
    expect(obterTipoToastValorGuardado('META_ATINGIDA', 'META_ATINGIDA')).toBe('simples');
  });

  it('toast: simples quando continua abaixo da meta', () => {
    expect(obterTipoToastValorGuardado('ABAIXO_DA_META', 'ABAIXO_DA_META')).toBe('simples');
  });

  it('toast: simples quando a edição derruba o valor e sai da meta atingida', () => {
    expect(obterTipoToastValorGuardado('META_ATINGIDA', 'ABAIXO_DA_META')).toBe('simples');
  });

  it('rótulo do botão: "Registrar" quando ainda não há valor guardado no mês', () => {
    expect(obterRotuloBotaoValorGuardado(0)).toBe('Registrar valor guardado');
  });

  it('rótulo do botão: "Editar" quando já existe valor registrado no mês', () => {
    expect(obterRotuloBotaoValorGuardado(150000)).toBe('Editar valor guardado');
  });
});
