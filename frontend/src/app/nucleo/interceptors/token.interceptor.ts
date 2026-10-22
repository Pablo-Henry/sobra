import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AutenticacaoService } from '../servicos/autenticacao.service';

// Anexa o token JWT em toda requisição, quando existir uma sessão válida.
export const tokenInterceptor: HttpInterceptorFn = (requisicao, proximo) => {
  const token = inject(AutenticacaoService).obterToken();
  if (!token) {
    return proximo(requisicao);
  }
  return proximo(requisicao.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
