import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { SitePage } from '../../models/page.model';
import { PageRepository } from '../page.repository';
import { PtNode, portableTextToBlocks } from './sanity-content.mapper';
import { SanityClient } from './sanity.client';
import { PAGE_BY_SLUG } from './sanity.queries';

interface RawPage {
  readonly id: string;
  readonly title: string;
  readonly slug: string;
  readonly metaDescription?: string | null;
  readonly updatedAt: string;
  readonly content?: readonly PtNode[] | null;
}

/** Lê páginas institucionais publicadas no Sanity (rascunhos não aparecem). */
@Injectable()
export class SanityPageRepository extends PageRepository {
  private readonly client = inject(SanityClient);

  getBySlug(slug: string): Observable<SitePage | null> {
    return this.client.fetch<RawPage | null>(PAGE_BY_SLUG, { slug }).pipe(
      map((raw) =>
        raw
          ? {
              id: raw.id,
              title: raw.title,
              slug: raw.slug,
              description: raw.metaDescription ?? '',
              updatedAt: raw.updatedAt,
              content: portableTextToBlocks(raw.content),
            }
          : null,
      ),
    );
  }
}
