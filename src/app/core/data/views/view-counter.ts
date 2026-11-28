import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of } from 'rxjs';
import { CMS_CONFIG } from '../../../../environments/cms.config';

interface ViewsResponse {
  readonly views: number;
}

/** O contador só existe quando há uma URL de API configurada (VIEWS_API_URL). */
export function isCounterEnabled(viewsApiUrl: string): boolean {
  return viewsApiUrl.trim() !== '';
}

/**
 * Contador de visualizações. A implementação real fala com o Worker (D1) em `VIEWS_API_URL`;
 * sem essa variável o contador fica desligado (nada é contado nem simulado).
 */
@Injectable({
  providedIn: 'root',
  useFactory: () => (isCounterEnabled(CMS_CONFIG.viewsApiUrl) ? inject(HttpViewCounter) : new DisabledViewCounter()),
})
export abstract class ViewCounter {
  abstract readonly enabled: boolean;
  /** Registra a visita (o servidor deduplica e ignora robôs) e devolve o total, ou null se indisponível. */
  abstract hit(slug: string): Observable<number | null>;
}

export class DisabledViewCounter extends ViewCounter {
  readonly enabled = false;
  hit(): Observable<number | null> {
    return of(null);
  }
}

@Injectable({ providedIn: 'root' })
export class HttpViewCounter extends ViewCounter {
  private readonly http = inject(HttpClient);
  readonly enabled = true;

  hit(slug: string): Observable<number | null> {
    const url = `${CMS_CONFIG.viewsApiUrl}/views/${encodeURIComponent(slug)}`;
    return this.http.post<ViewsResponse>(url, null).pipe(
      map((response) => (Number.isFinite(response.views) ? response.views : null)),
      // Falha do contador nunca deve afetar a leitura do artigo.
      catchError(() => of(null)),
    );
  }
}
