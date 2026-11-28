import { Injectable, inject } from '@angular/core';
import { Observable, map, switchMap } from 'rxjs';
import { AdminPostSummary, resolveStatus } from '../../models/admin.model';
import { AdminRepository } from '../admin.repository';
import { COUNTS_BATCH_MAX, ViewCounter } from '../views/view-counter';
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
  private readonly counter = inject(ViewCounter);

  list(): Observable<readonly AdminPostSummary[]> {
    return this.client.fetch<RawAdminPost[]>(ADMIN_LIST).pipe(
      // O ranking traz os mais lidos (até COUNTS_BATCH_MAX); os demais aparecem com 0.
      switchMap((posts) => this.counter.top(COUNTS_BATCH_MAX).pipe(map((top) => ({ posts, views: new Map(top.map((t) => [t.slug, t.views])) })))),
      map(({ posts, views }) =>
        posts.map((p) => ({
          id: p.id,
          title: p.title,
          slug: p.slug,
          status: resolveStatus(p.publishedAt),
          publishedAt: p.publishedAt,
          updatedAt: p.updatedAt,
          categoryName: p.categoryName ?? 'Sem categoria',
          views: views.get(p.slug) ?? 0,
        })),
      ),
    );
  }
}
