import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client';
import { CodigoErro, MENSAGENS_ERRO } from '../mensagens';
import { ErroDeCampo, ExcecaoApi } from '../excecao-api';

// Código usado quando o erro não veio da nossa ExcecaoApi
function codigoPadraoDoStatus(status: number): CodigoErro {
  if (status === 400) { return 'VALIDACAO_FALHOU'; }
  if (status === 401) { return 'SESSAO_EXPIRADA'; }
  if (status === 404) { return 'NAO_ENCONTRADO'; }
  if (status === 429) { return 'MUITAS_TENTATIVAS'; }
  return 'ERRO_INTERNO';
}

@Catch()
export class FiltroExcecoes implements ExceptionFilter {
  private readonly registro = new Logger('FiltroExcecoes');

  catch(excecao: unknown, host: ArgumentsHost) {
    const contexto = host.switchToHttp();
    const resposta = contexto.getResponse();
    const requisicao = contexto.getRequest();

    let status = 500;
    let codigo: CodigoErro = 'ERRO_INTERNO';
    let erros: ErroDeCampo[] | undefined;

    if (excecao instanceof ExcecaoApi) {
      status = excecao.getStatus();
      codigo = excecao.codigo;
      erros = excecao.erros;
    } else if (excecao instanceof Prisma.PrismaClientKnownRequestError && excecao.code === 'P2025') {
      // Registro não encontrado no Prisma (ex.: update/delete em id inexistente)
      status = 404;
      codigo = 'NAO_ENCONTRADO';
    } else if (excecao instanceof HttpException) {
      status = excecao.getStatus();
      codigo = codigoPadraoDoStatus(status);
    } else {
      this.registro.error(excecao);
    }

    const corpo: Record<string, unknown> = {
      statusCode: status,
      codigo: codigo,
      mensagem: MENSAGENS_ERRO[codigo],
      caminho: requisicao.url,
      dataHora: new Date().toISOString(),
    };
    if (erros && erros.length > 0) {
      corpo.erros = erros;
    }
    resposta.status(status).json(corpo);
  }
}
