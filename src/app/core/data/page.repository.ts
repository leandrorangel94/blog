import { Observable } from 'rxjs';
import { SitePage } from '../models/page.model';

/** Contrato para páginas institucionais. Implementações: Mock (demonstração) e Sanity. */
export abstract class PageRepository {
  /** null quando a página não existe (ou ainda é rascunho no CMS). */
  abstract getBySlug(slug: string): Observable<SitePage | null>;
}
