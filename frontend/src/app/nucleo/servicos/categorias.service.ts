import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Categoria, CriarCategoriaDto, TipoLancamento } from '../modelos';

// Chamadas HTTP do recurso /categorias.
@Injectable({ providedIn: 'root' })
export class CategoriasService {
  private readonly http = inject(HttpClient);
  private readonly urlBase = `${environment.urlApi}/categorias`;

  listar(tipo?: TipoLancamento): Observable<Categoria[]> {
    let parametros = new HttpParams();
    if (tipo) {
      parametros = parametros.set('tipo', tipo);
    }
    return this.http.get<Categoria[]>(this.urlBase, { params: parametros });
  }

  criar(dados: CriarCategoriaDto): Observable<Categoria> {
    return this.http.post<Categoria>(this.urlBase, dados);
  }

  excluir(id: string): Observable<void> {
    return this.http.delete<void>(`${this.urlBase}/${id}`);
  }
}
