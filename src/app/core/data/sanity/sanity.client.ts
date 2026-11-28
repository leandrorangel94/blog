import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { CMS_CONFIG } from '../../../../environments/cms.config';

export type GroqParams = Readonly<Record<string, string | number | boolean | readonly string[] | null>>;

/** Abstração do acesso ao Sanity: permite testar as consultas sem rede. */
export abstract class SanityClient {
  abstract fetch<T>(query: string, params?: GroqParams): Observable<T>;
}

interface QueryResponse<T> {
  readonly result: T;
}

/**
 * Leitura pública via API CDN do Sanity (somente artigos publicados).
 * Não usa token: dataset público + `perspective=published`.
 */
@Injectable()
export class HttpSanityClient extends SanityClient {
  private readonly http = inject(HttpClient);

  private readonly endpoint =
    `https://${CMS_CONFIG.projectId}.apicdn.sanity.io/v${CMS_CONFIG.apiVersion}` +
    `/data/query/${CMS_CONFIG.dataset}`;

  fetch<T>(query: string, params: GroqParams = {}): Observable<T> {
    let httpParams = new HttpParams().set('query', query).set('perspective', 'published');
    for (const [name, value] of Object.entries(params)) {
      httpParams = httpParams.set(`$${name}`, JSON.stringify(value));
    }
    return this.http.get<QueryResponse<T>>(this.endpoint, { params: httpParams }).pipe(map((r) => r.result));
  }
}
