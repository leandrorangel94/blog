import { HttpClient } from '@angular/common/http';
import { isPlatformServer } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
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
  /** Visualizações de vários artigos de uma vez (slug → total). Vazio se indisponível. */
  abstract counts(slugs: readonly string[]): Observable<Readonly<Record<string, number>>>;
  /** Os artigos mais lidos, do maior para o menor. Vazio se indisponível. */
  abstract top(limit: number): Observable<readonly TopEntry[]>;
}

export interface TopEntry {
  readonly slug: string;
  readonly views: number;
}

/** Máximo de artigos por consulta em lote (igual ao limite do Worker). */
export const COUNTS_BATCH_MAX = 100;

export class DisabledViewCounter extends ViewCounter {
  readonly enabled = false;
  hit(): Observable<number | null> {
    return of(null);
  }
  counts(): Observable<Readonly<Record<string, number>>> {
    return of({});
  }
  top(): Observable<readonly TopEntry[]> {
    return of([]);
  }
}

@Injectable({ providedIn: 'root' })
export class HttpViewCounter extends ViewCounter {
  private readonly http = inject(HttpClient);
  /** No servidor (build/prerender) não há Worker a consultar: contagens só são pedidas no navegador. */
  private readonly onServer = isPlatformServer(inject(PLATFORM_ID));
  readonly enabled = true;

  hit(slug: string): Observable<number | null> {
    const url = `${CMS_CONFIG.viewsApiUrl}/views/${encodeURIComponent(slug)}`;
    return this.http.post<ViewsResponse>(url, null).pipe(
      map((response) => (Number.isFinite(response.views) ? response.views : null)),
      // Falha do contador nunca deve afetar a leitura do artigo.
      catchError(() => of(null)),
    );
  }

  counts(slugs: readonly string[]): Observable<Readonly<Record<string, number>>> {
    const unique = [...new Set(slugs)].slice(0, COUNTS_BATCH_MAX);
    if (this.onServer || unique.length === 0) return of({});
    const url = `${CMS_CONFIG.viewsApiUrl}/views?slugs=${unique.map(encodeURIComponent).join(',')}`;
    return this.http.get<{ views?: Record<string, number> }>(url).pipe(
      map((response) => sanitizeCounts(response.views)),
      catchError(() => of({})),
    );
  }

  top(limit: number): Observable<readonly TopEntry[]> {
    if (this.onServer) return of([]);
    const url = `${CMS_CONFIG.viewsApiUrl}/top?limit=${Math.max(1, Math.min(COUNTS_BATCH_MAX, Math.floor(limit)))}`;
    return this.http.get<{ items?: TopEntry[] }>(url).pipe(
      map((response) =>
        (response.items ?? []).filter((item) => typeof item.slug === 'string' && Number.isFinite(item.views) && item.views > 0),
      ),
      catchError(() => of([])),
    );
  }
}

/** Mantém só valores numéricos válidos (a resposta vem de fora do app). */
function sanitizeCounts(raw: Record<string, number> | undefined): Record<string, number> {
  const result: Record<string, number> = {};
  for (const [slug, views] of Object.entries(raw ?? {})) {
    if (Number.isFinite(views) && views >= 0) result[slug] = views;
  }
  return result;
}
