import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ResumoAnual, ResumoMensal, TipoLancamento, TotalAno, TotalCategoria } from '../modelos';

// Chamadas HTTP do recurso /resumos.
@Injectable({ providedIn: 'root' })
export class ResumosService {
  private readonly http = inject(HttpClient);
  private readonly urlBase = `${environment.urlApi}/resumos`;

  mensal(mes: number, ano: number): Observable<ResumoMensal> {
    const parametros = new HttpParams().set('mes', mes).set('ano', ano);
    return this.http.get<ResumoMensal>(`${this.urlBase}/mensal`, { params: parametros });
  }

  // Registra/substitui o valor guardado no mês (PUT /resumos/mensal/guardado). Não soma, substitui.
  registrarValorGuardado(mes: number, ano: number, valorEmCentavos: number): Observable<ResumoMensal> {
    const parametros = new HttpParams().set('mes', mes).set('ano', ano);
    return this.http.put<ResumoMensal>(`${this.urlBase}/mensal/guardado`, { valorEmCentavos }, { params: parametros });
  }

  mensalPorCategoria(mes: number, ano: number, tipo: TipoLancamento): Observable<TotalCategoria[]> {
    const parametros = new HttpParams().set('mes', mes).set('ano', ano).set('tipo', tipo);
    return this.http.get<TotalCategoria[]>(`${this.urlBase}/mensal/categorias`, { params: parametros });
  }

  anual(ano: number): Observable<ResumoAnual> {
    const parametros = new HttpParams().set('ano', ano);
    return this.http.get<ResumoAnual>(`${this.urlBase}/anual`, { params: parametros });
  }

  comparativoAnos(quantidade?: number): Observable<TotalAno[]> {
    let parametros = new HttpParams();
    if (quantidade) {
      parametros = parametros.set('quantidade', quantidade);
    }
    return this.http.get<TotalAno[]>(`${this.urlBase}/comparativo-anos`, { params: parametros });
  }
}
