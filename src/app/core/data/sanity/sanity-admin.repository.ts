import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { AdminPostSummary, resolveStatus } from '../../models/admin.model';
import { AdminRepository } from '../admin.repository';
import { SanityClient } from './sanity.client';

interface RawAdminPost {
  readonly id: string;
  readonly title: string;
  readonly slug: string;
  readonly publishedAt: string;
  readonly updatedAt: string;
  readonly categoryName?: string | null;
}

/** Publicados (inclui os de data futura = agendados). Rascunhos só aparecem no Studio. */
export const ADMIN_LIST = `*[_type == "post" && defined(slug.current) && defined(publishedAt)] | order(publishedAt desc) {
  "id": _id, title, "slug": slug.current, publishedAt, "updatedAt": _updatedAt, "categoryName": category->name
}`;

@Injectable()
export class SanityAdminRepository extends AdminRepository {
  private readonly client = inject(SanityClient);

  list(): Observable<readonly AdminPostSummary[]> {
    return this.client.fetch<RawAdminPost[]>(ADMIN_LIST).pipe(
      map((posts) =>
        posts.map((p) => ({
          id: p.id,
          title: p.title,
          slug: p.slug,
          status: resolveStatus(p.publishedAt),
          publishedAt: p.publishedAt,
          updatedAt: p.updatedAt,
          categoryName: p.categoryName ?? 'Sem categoria',
          // Contador de visualizações: Etapa 7.
          views: 0,
        })),
      ),
    );
  }
}
