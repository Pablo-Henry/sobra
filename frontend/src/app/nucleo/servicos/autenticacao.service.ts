import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CadastroDto, RespostaAutenticacao, Usuario } from '../modelos';

const CHAVE_TOKEN = 'sobra-token';
const CHAVE_USUARIO = 'sobra-usuario';
const CHAVE_EXPIRACAO = 'sobra-expira-em';

// Guarda a sessão no localStorage e expõe o usuário atual como signal (Singleton).
@Injectable({ providedIn: 'root' })
export class AutenticacaoService {
  private readonly http = inject(HttpClient);
  private readonly roteador = inject(Router);
  readonly usuario = signal<Usuario | null>(this.lerUsuarioSalvo());

  cadastrar(dados: CadastroDto): Observable<RespostaAutenticacao> {
    return this.http
      .post<RespostaAutenticacao>(`${environment.urlApi}/auth/cadastro`, dados)
      .pipe(tap((resposta) => this.salvarSessao(resposta)));
  }

  entrar(email: string, senha: string): Observable<RespostaAutenticacao> {
    return this.http
      .post<RespostaAutenticacao>(`${environment.urlApi}/auth/entrar`, { email, senha })
      .pipe(tap((resposta) => this.salvarSessao(resposta)));
  }

  sair(): void {
    localStorage.removeItem(CHAVE_TOKEN);
    localStorage.removeItem(CHAVE_USUARIO);
    localStorage.removeItem(CHAVE_EXPIRACAO);
    this.usuario.set(null);
    this.roteador.navigateByUrl('/entrar');
  }

  obterToken(): string | null {
    const expiraEm = Number(localStorage.getItem(CHAVE_EXPIRACAO));
    if (!expiraEm || Date.now() > expiraEm) {
      return null;
    }
    return localStorage.getItem(CHAVE_TOKEN);
  }

  estaLogado(): boolean {
    return this.obterToken() !== null;
  }

  atualizarUsuario(usuario: Usuario): void {
    localStorage.setItem(CHAVE_USUARIO, JSON.stringify(usuario));
    this.usuario.set(usuario);
  }

  private salvarSessao(resposta: RespostaAutenticacao): void {
    localStorage.setItem(CHAVE_TOKEN, resposta.tokenAcesso);
    localStorage.setItem(CHAVE_EXPIRACAO, String(Date.now() + resposta.expiraEm * 1000));
    this.atualizarUsuario(resposta.usuario);
  }

  private lerUsuarioSalvo(): Usuario | null {
    const texto = localStorage.getItem(CHAVE_USUARIO);
    if (!texto) {
      return null;
    }
    // Se o valor salvo estiver corrompido, trata como se não houvesse sessão.
    try {
      return JSON.parse(texto) as Usuario;
    } catch {
      localStorage.removeItem(CHAVE_USUARIO);
      return null;
    }
  }
}
