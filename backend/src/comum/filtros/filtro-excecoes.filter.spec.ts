import { ArgumentsHost, NotFoundException } from '@nestjs/common';
import { ThrottlerException } from '@nestjs/throttler';
import { FiltroExcecoes } from './filtro-excecoes.filter';
import { ExcecaoApi } from '../excecao-api';

function criarHostFalso() {
  const resposta = { status: jest.fn().mockReturnThis(), json: jest.fn() };
  const host = {
    switchToHttp: () => ({
      getResponse: () => resposta,
      getRequest: () => ({ url: '/api/teste' }),
    }),
  } as unknown as ArgumentsHost;
  return { host, resposta };
}

describe('FiltroExcecoes', () => {
  const filtro = new FiltroExcecoes();

  it('formata ExcecaoApi com código e erros de campo', () => {
    const { host, resposta } = criarHostFalso();
    filtro.catch(new ExcecaoApi(400, 'VALIDACAO_FALHOU', [{ campo: 'cpf', mensagem: 'x' }]), host);
    expect(resposta.status).toHaveBeenCalledWith(400);
    const corpo = resposta.json.mock.calls[0][0];
    expect(corpo.codigo).toBe('VALIDACAO_FALHOU');
    expect(corpo.erros).toEqual([{ campo: 'cpf', mensagem: 'x' }]);
    expect(corpo.caminho).toBe('/api/teste');
    expect(typeof corpo.dataHora).toBe('string');
  });

  it('converte 404 genérico em NAO_ENCONTRADO', () => {
    const { host, resposta } = criarHostFalso();
    filtro.catch(new NotFoundException(), host);
    expect(resposta.json.mock.calls[0][0].codigo).toBe('NAO_ENCONTRADO');
  });

  it('converte throttler em MUITAS_TENTATIVAS', () => {
    const { host, resposta } = criarHostFalso();
    filtro.catch(new ThrottlerException(), host);
    expect(resposta.status).toHaveBeenCalledWith(429);
    expect(resposta.json.mock.calls[0][0].codigo).toBe('MUITAS_TENTATIVAS');
  });

  it('esconde detalhes de erros desconhecidos', () => {
    const { host, resposta } = criarHostFalso();
    filtro.catch(new Error('senha do banco: 123'), host);
    expect(resposta.status).toHaveBeenCalledWith(500);
    const corpo = resposta.json.mock.calls[0][0];
    expect(corpo.codigo).toBe('ERRO_INTERNO');
    expect(JSON.stringify(corpo)).not.toContain('senha do banco');
  });
});
