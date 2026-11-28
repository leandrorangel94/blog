import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Category, Post, Tag } from '../../models/post.model';
import { contentToText, normalize } from '../../utils/content.utils';
import { AdjacentPosts, Page, PostQuery, PostRepository } from '../post.repository';
import { MOCK_CATEGORIES, MOCK_POSTS, MOCK_TAGS } from './mock-data';

export const DEFAULT_PAGE_SIZE = 6;

/** Implementação em memória com dados de EXEMPLO. Substituída pelo CMS na Etapa 5. */
@Injectable()
export class MockPostRepository extends PostRepository {
  readonly hasViewCounts = true;

  private readonly published: readonly Post[] = MOCK_POSTS.filter((post) => post.status === 'published')
    .slice()
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  list(query: PostQuery): Observable<Page<Post>> {
    const { category, tag, search, sort = 'recent', pageSize = DEFAULT_PAGE_SIZE } = query;
    const term = search ? normalize(search.trim()) : '';

    let items = this.published.filter(
      (post) =>
        (!category || post.category.slug === category) &&
        (!tag || post.tags.some((t) => t.slug === tag)) &&
        (!term || normalize(`${post.title} ${post.summary} ${contentToText(post.content)}`).includes(term)),
    );

    if (sort === 'oldest') items = items.slice().reverse();
    if (sort === 'popular') items = items.slice().sort((a, b) => b.views - a.views);

    const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
    const page = Math.min(Math.max(1, query.page ?? 1), pageCount);
    return of({
      items: items.slice((page - 1) * pageSize, page * pageSize),
      total: items.length,
      page,
      pageCount,
    });
  }

  getBySlug(slug: string): Observable<Post | null> {
    return of(this.published.find((post) => post.slug === slug) ?? null);
  }

  featured(): Observable<Post | null> {
    return of(this.published.find((post) => post.featured) ?? this.published[0] ?? null);
  }

  popular(limit: number): Observable<readonly Post[]> {
    return of(this.published.slice().sort((a, b) => b.views - a.views).slice(0, limit));
  }

  related(post: Post, limit: number): Observable<readonly Post[]> {
    const tagSlugs = new Set(post.tags.map((t) => t.slug));
    const score = (candidate: Post): number =>
      (candidate.category.id === post.category.id ? 2 : 0) +
      candidate.tags.filter((t) => tagSlugs.has(t.slug)).length;
    return of(
      this.published
        .filter((c) => c.id !== post.id && score(c) > 0)
        .sort((a, b) => score(b) - score(a) || b.publishedAt.localeCompare(a.publishedAt))
        .slice(0, limit),
    );
  }

  adjacent(post: Post): Observable<AdjacentPosts> {
    const index = this.published.findIndex((p) => p.id === post.id);
    return of({
      // A lista é do mais novo para o mais antigo: "anterior" = mais antigo, "próximo" = mais novo.
      previous: index >= 0 ? (this.published[index + 1] ?? null) : null,
      next: index > 0 ? this.published[index - 1] : null,
    });
  }

  categories(): Observable<readonly Category[]> {
    return of(
      MOCK_CATEGORIES.map((c) => ({ ...c, postCount: this.published.filter((p) => p.category.id === c.id).length })),
    );
  }

  tags(): Observable<readonly Tag[]> {
    return of(
      MOCK_TAGS.map((t) => ({ ...t, postCount: this.published.filter((p) => p.tags.some((x) => x.id === t.id)).length })),
    );
  }

  slugs(): Observable<readonly string[]> {
    return of(this.published.map((post) => post.slug));
  }
}
