import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AtualizarLancamentoDto, CriarLancamentoDto, Lancamento, PaginaLancamentos, TipoLancamento } from '../modelos';

export interface FiltroLancamentos {
  tipo: TipoLancamento;
  mes: number;
  ano: number;
  pagina?: number;
}

// Chamadas HTTP do recurso /lancamentos.
@Injectable({ providedIn: 'root' })
export class LancamentosService {
  private readonly http = inject(HttpClient);
  private readonly urlBase = `${environment.urlApi}/lancamentos`;

  listar(filtro: FiltroLancamentos): Observable<PaginaLancamentos> {
    let parametros = new HttpParams().set('tipo', filtro.tipo).set('mes', filtro.mes).set('ano', filtro.ano);
    if (filtro.pagina) {
      parametros = parametros.set('pagina', filtro.pagina);
    }
    return this.http.get<PaginaLancamentos>(this.urlBase, { params: parametros });
  }

  criar(dados: CriarLancamentoDto): Observable<Lancamento> {
    return this.http.post<Lancamento>(this.urlBase, dados);
  }

  atualizar(id: string, dados: AtualizarLancamentoDto): Observable<Lancamento> {
    return this.http.patch<Lancamento>(`${this.urlBase}/${id}`, dados);
  }

  excluir(id: string): Observable<void> {
    return this.http.delete<void>(`${this.urlBase}/${id}`);
  }
}
