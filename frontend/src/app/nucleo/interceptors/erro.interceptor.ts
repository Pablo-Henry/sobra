import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { MENSAGENS } from '../mensagens';
import { ErroApi } from '../modelos';
import { AutenticacaoService } from '../servicos/autenticacao.service';
import { NotificacaoService } from '../servicos/notificacao.service';

// Mostra o toast de erro. Os erros por campo ficam para o formulário tratar (erro.error.erros).
export const erroInterceptor: HttpInterceptorFn = (requisicao, proximo) => {
  const notificacao = inject(NotificacaoService);
  const autenticacao = inject(AutenticacaoService);
  return proximo(requisicao).pipe(
    catchError((erro: HttpErrorResponse) => {
      const corpo = erro.error as ErroApi | undefined;
      if (erro.status === 0) {
        notificacao.erro(MENSAGENS.erros.SEM_CONEXAO);
      } else if (erro.status === 401 && !requisicao.url.includes('/auth/')) {
        notificacao.erro(MENSAGENS.erros.SESSAO_EXPIRADA);
        autenticacao.sair();
      } else if (corpo && corpo.mensagem) {
        notificacao.erro(corpo.mensagem);
      } else {
        notificacao.erro(MENSAGENS.erros.ERRO_INTERNO);
      }
      return throwError(() => erro);
    }),
  );
};
