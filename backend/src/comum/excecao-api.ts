import { HttpException } from '@nestjs/common';
import { CodigoErro, MENSAGENS_ERRO } from './mensagens';

export interface ErroDeCampo {
  campo: string;
  mensagem: string;
}

// Erro padrão da API: sempre carrega um código e a mensagem amigável
export class ExcecaoApi extends HttpException {
  constructor(
    status: number,
    public readonly codigo: CodigoErro,
    public readonly erros?: ErroDeCampo[],
  ) {
    super(MENSAGENS_ERRO[codigo], status);
  }
}
