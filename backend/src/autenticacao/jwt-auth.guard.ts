import { ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { CHAVE_ROTA_PUBLICA } from '../comum/decorators/publica.decorator';
import { ExcecaoApi } from '../comum/excecao-api';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private readonly refletor: Reflector) {
    super();
  }

  canActivate(contexto: ExecutionContext) {
    const ehPublica = this.refletor.getAllAndOverride<boolean>(CHAVE_ROTA_PUBLICA, [
      contexto.getHandler(),
      contexto.getClass(),
    ]);
    if (ehPublica) {
      return true;
    }
    return super.canActivate(contexto);
  }

  handleRequest<TUsuario>(erro: unknown, usuario: TUsuario): TUsuario {
    if (erro || !usuario) {
      throw new ExcecaoApi(401, 'SESSAO_EXPIRADA');
    }
    return usuario;
  }
}
