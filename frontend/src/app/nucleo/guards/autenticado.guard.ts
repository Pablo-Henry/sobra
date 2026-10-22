import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AutenticacaoService } from '../servicos/autenticacao.service';

// Só deixa passar quem está logado. Sem sessão, manda para /entrar.
export const autenticadoGuard: CanActivateFn = () => {
  if (inject(AutenticacaoService).estaLogado()) {
    return true;
  }
  return inject(Router).parseUrl('/entrar');
};
