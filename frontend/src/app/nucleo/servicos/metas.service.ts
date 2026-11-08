import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AporteMetaResposta, Meta, SalvarMetaDto } from '../modelos';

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

  // Guarda um valor manual na meta (progresso não é mais automático, RN05 revista).
  aportar(valorEmCentavos: number): Observable<AporteMetaResposta> {
    return this.http.post<AporteMetaResposta>(`${this.urlBase}/aporte`, { valorEmCentavos });
  }

  // Retira um valor já acumulado na meta. Nunca marca a meta como atingida.
  retirar(valorEmCentavos: number): Observable<AporteMetaResposta> {
    return this.http.post<AporteMetaResposta>(`${this.urlBase}/retirada`, { valorEmCentavos });
  }
}
