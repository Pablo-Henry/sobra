import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Meta, SalvarMetaDto } from '../modelos';

// Chamadas HTTP do recurso /metas.
@Injectable({ providedIn: 'root' })
export class MetasService {
  private readonly http = inject(HttpClient);
  private readonly urlBase = `${environment.urlApi}/metas`;

  obterAtual(): Observable<Meta | null> {
    return this.http.get<Meta | null>(this.urlBase);
  }

  salvar(dados: SalvarMetaDto): Observable<Meta> {
    return this.http.put<Meta>(this.urlBase, dados);
  }

  remover(): Observable<void> {
    return this.http.delete<void>(this.urlBase);
  }
}
