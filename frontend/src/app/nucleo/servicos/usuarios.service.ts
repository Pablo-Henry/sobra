import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AtualizarUsuarioDto, Usuario } from '../modelos';

// Chamadas HTTP do recurso /usuarios.
@Injectable({ providedIn: 'root' })
export class UsuariosService {
  private readonly http = inject(HttpClient);
  private readonly urlBase = `${environment.urlApi}/usuarios`;

  obterPerfil(): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.urlBase}/eu`);
  }

  atualizarPerfil(dados: AtualizarUsuarioDto): Observable<Usuario> {
    return this.http.patch<Usuario>(`${this.urlBase}/eu`, dados);
  }
}
