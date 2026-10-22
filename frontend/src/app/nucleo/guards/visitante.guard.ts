import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AutenticacaoService } from '../servicos/autenticacao.service';

// Só deixa passar quem não está logado. Quem já tem sessão vai direto para /painel.
export const visitanteGuard: CanActivateFn = () => {
  if (inject(AutenticacaoService).estaLogado()) {
    return inject(Router).parseUrl('/painel');
  }
  return true;
};
