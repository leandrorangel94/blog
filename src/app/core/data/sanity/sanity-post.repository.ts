import { Injectable, inject } from '@angular/core';
import { Observable, map, of, switchMap } from 'rxjs';
import { ImageAsset } from '../../models/content.model';
import { Author, Category, Post, Tag } from '../../models/post.model';
import { normalize } from '../../utils/content.utils';
import { AdjacentPosts, Page, PostQuery, PostRepository } from '../post.repository';
import { DEFAULT_PAGE_SIZE } from '../mock/mock-post.repository';
import { PtNode, portableTextToBlocks } from './sanity-content.mapper';
import { COUNTS_BATCH_MAX, ViewCounter } from '../views/view-counter';
import { SanityClient } from './sanity.client';
import {
  ADJACENT,
  BY_SLUG,
  BY_SLUGS,
  CATEGORIES,
  FEATURED,
  LATEST,
  RECENT_CANDIDATES,
  SLUGS,
  TAGS,
  listQuery,
  searchQuery,
} from './sanity.queries';

/** Formato bruto retornado pelas consultas GROQ (ver sanity.queries.ts). */
interface RawImage {
  readonly alt?: string | null;
  readonly caption?: string | null;
  readonly url?: string | null;
  readonly width?: number | null;
  readonly height?: number | null;
}
interface RawPost {
  readonly id: string;
  readonly title: string;
  readonly slug: string;
  readonly subtitle?: string | null;
  readonly summary: string;
  readonly featured?: boolean | null;
  readonly coverImage?: RawImage | null;
  readonly author?: Author | null;
  readonly category?: Category | null;
  readonly tags?: readonly Tag[] | null;
  readonly createdAt: string;
  readonly publishedAt: string;
  readonly updatedAt: string;
  readonly metaTitle?: string | null;
  readonly metaDescription?: string | null;
  readonly canonicalUrl?: string | null;
  readonly textLength?: number | null;
  readonly content?: readonly PtNode[] | null;
  readonly gallery?: readonly RawImage[] | null;
  /** Só nas buscas: texto do corpo para comparação sem acentos. */
  readonly searchText?: string | null;
}

const WORDS_PER_MINUTE = 200;
const CHARS_PER_WORD = 5;

const FALLBACK_AUTHOR: Author = { id: 'unknown', name: 'Equipe', slug: 'equipe', bio: '' };
const FALLBACK_CATEGORY: Category = { id: 'uncategorized', name: 'Geral', slug: 'geral', description: '' };

const optional = <T>(value: T | null | undefined): T | undefined => value ?? undefined;

function mapImage(raw: RawImage | null | undefined, fallbackAlt: string): ImageAsset {
  return {
    url: raw?.url ?? '',
    alt: raw?.alt || fallbackAlt,
    caption: optional(raw?.caption),
    width: optional(raw?.width),
    height: optional(raw?.height),
  };
}

export function mapPost(raw: RawPost): Post {
  return {
    id: raw.id,
    title: raw.title,
    slug: raw.slug,
    subtitle: optional(raw.subtitle),
    summary: raw.summary,
    content: portableTextToBlocks(raw.content),
    coverImage: mapImage(raw.coverImage, raw.title),
    gallery: raw.gallery?.map((image) => mapImage(image, raw.title)),
    author: raw.author ?? FALLBACK_AUTHOR,
    category: raw.category ?? FALLBACK_CATEGORY,
    tags: raw.tags ?? [],
    status: 'published',
    featured: !!raw.featured,
    createdAt: raw.createdAt,
    publishedAt: raw.publishedAt,
    updatedAt: raw.updatedAt,
    // O contador de visualizações vive fora do CMS e entra na Etapa 7.
    views: 0,
    readingTimeMinutes: Math.max(1, Math.ceil((raw.textLength ?? 0) / CHARS_PER_WORD / WORDS_PER_MINUTE)),
    metaTitle: optional(raw.metaTitle),
    metaDescription: optional(raw.metaDescription),
    canonicalUrl: optional(raw.canonicalUrl),
  };
}

/** Implementação real: lê o conteúdo publicado do Sanity. */
@Injectable()
export class SanityPostRepository extends PostRepository {
  private readonly client = inject(SanityClient);

  private readonly counter = inject(ViewCounter);

  /** Com o contador ativo (VIEWS_API_URL), liga "Mais lidos", a ordenação por leituras e as visualizações nos cards. */
  override readonly hasViewCounts = this.counter.enabled;

  list(query: PostQuery): Observable<Page<Post>> {
    const pageSize = query.pageSize ?? DEFAULT_PAGE_SIZE;
    if (query.search?.trim() || query.sort === 'popular') return this.searchOrRank(query, pageSize);
    const { groq, params } = listQuery(query, pageSize);
    return this.client.fetch<{ items: RawPost[]; total: number }>(groq, params).pipe(
      map(({ items, total }) => {
        const pageCount = Math.max(1, Math.ceil(total / pageSize));
        // Página fora do intervalo devolve lista vazia: o componente mostra "nenhum resultado".
        const page = Math.min(Math.max(1, query.page ?? 1), pageCount);
        return { items: items.map(mapPost), total, page, pageCount };
      }),
    );
  }

  /**
   * Busca sem acento e sem diferença de maiúsculas (todos os termos precisam aparecer no título, resumo ou corpo)
   * e/ou ordenação por mais lidos. Examina os candidatos no navegador (limite em SEARCH_CANDIDATE_LIMIT).
   */
  private searchOrRank(query: PostQuery, pageSize: number): Observable<Page<Post>> {
    const terms = normalize(query.search ?? '')
      .split(/\s+/)
      .filter(Boolean);
    const { groq, params } = searchQuery(query);
    return this.client.fetch<RawPost[]>(groq, params).pipe(
      switchMap((candidates) => {
        const matches = candidates
          .filter((raw) => {
            const text = normalize(`${raw.title} ${raw.summary} ${raw.searchText ?? ''}`);
            return terms.every((term) => text.includes(term));
          })
          .map(mapPost);
        const ordered$ = query.sort === 'popular' ? this.rankByViews(matches) : of(matches);
        return ordered$.pipe(
          switchMap((ordered) => {
            const pageCount = Math.max(1, Math.ceil(ordered.length / pageSize));
            const page = Math.min(Math.max(1, query.page ?? 1), pageCount);
            return of({ items: ordered.slice((page - 1) * pageSize, page * pageSize), total: ordered.length, page, pageCount });
          }),
        );
      }),
    );
  }

  /** Ordena do mais lido para o menos lido (empate: o mais recente primeiro), com os totais do ranking. */
  private rankByViews(posts: readonly Post[]): Observable<Post[]> {
    return this.counter.top(COUNTS_BATCH_MAX).pipe(
      map((top) => {
        const views = new Map(top.map((entry) => [entry.slug, entry.views]));
        return posts
          .map((post) => ({ ...post, views: views.get(post.slug) ?? 0 }))
          .sort((x, y) => y.views - x.views || y.publishedAt.localeCompare(x.publishedAt));
      }),
    );
  }

  getBySlug(slug: string): Observable<Post | null> {
    return this.client.fetch<RawPost | null>(BY_SLUG, { slug }).pipe(map((raw) => (raw ? mapPost(raw) : null)));
  }

  featured(): Observable<Post | null> {
    return this.client.fetch<RawPost | null>(FEATURED).pipe(map((raw) => (raw ? mapPost(raw) : null)));
  }

  popular(limit: number): Observable<readonly Post[]> {
    if (!this.counter.enabled) {
      // Sem contador, o mais próximo disponível são os mais recentes (a interface esconde a seção).
      return this.client.fetch<RawPost[]>(LATEST, { limit }).pipe(map((items) => items.map(mapPost)));
    }
    return this.counter.top(limit).pipe(
      switchMap((top) => {
        if (top.length === 0) return of([]);
        return this.client.fetch<RawPost[]>(BY_SLUGS, { slugs: top.map((entry) => entry.slug) }).pipe(
          map((items) => {
            const views = new Map(top.map((entry) => [entry.slug, entry.views]));
            return items
              .map(mapPost)
              .map((post) => ({ ...post, views: views.get(post.slug) ?? 0 }))
              .sort((x, y) => y.views - x.views || y.publishedAt.localeCompare(x.publishedAt))
              .slice(0, limit);
          }),
        );
      }),
    );
  }

  related(post: Post, limit: number): Observable<readonly Post[]> {
    const tagIds = post.tags.map((t) => t.id);
    return this.client
      .fetch<RawPost[]>(RECENT_CANDIDATES, { id: post.id, category: post.category.id, tags: tagIds })
      .pipe(
        map((candidates) => {
          const score = (c: Post): number =>
            (c.category.id === post.category.id ? 2 : 0) + c.tags.filter((t) => tagIds.includes(t.id)).length;
          return candidates
            .map(mapPost)
            .sort((a, b) => score(b) - score(a) || b.publishedAt.localeCompare(a.publishedAt))
            .slice(0, limit);
        }),
      );
  }

  adjacent(post: Post): Observable<AdjacentPosts> {
    return this.client
      .fetch<{ previous: RawPost | null; next: RawPost | null }>(ADJACENT, { date: post.publishedAt })
      .pipe(map((r) => ({ previous: r.previous ? mapPost(r.previous) : null, next: r.next ? mapPost(r.next) : null })));
  }

  categories(): Observable<readonly Category[]> {
    return this.client.fetch<Category[]>(CATEGORIES);
  }

  tags(): Observable<readonly Tag[]> {
    return this.client.fetch<Tag[]>(TAGS);
  }

  slugs(): Observable<readonly string[]> {
    return this.client.fetch<string[]>(SLUGS);
  }
}
