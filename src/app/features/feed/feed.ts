import { Component, computed, effect, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { forkJoin, switchMap } from 'rxjs';
import { PostQuery, PostRepository, PostSort } from '../../core/data/post.repository';
import { SeoService } from '../../core/services/seo.service';
import { PostCard } from '../../shared/components/post-card/post-card';
import { Pagination } from '../../shared/components/pagination/pagination';

const SORT_OPTIONS: readonly { value: PostSort; label: string }[] = [
  { value: 'recent', label: 'Mais recentes' },
  { value: 'oldest', label: 'Mais antigos' },
  { value: 'popular', label: 'Mais lidos' },
];

/**
 * Feed com filtros via query params (compartilháveis e indexáveis):
 * ?categoria=&tag=&q=&ordem=&pagina=
 */
@Component({
  selector: 'app-feed',
  imports: [ReactiveFormsModule, RouterLink, PostCard, Pagination],
  templateUrl: './feed.html',
  styleUrl: './feed.scss',
})
export class Feed {
  private readonly repository = inject(PostRepository);
  private readonly router = inject(Router);
  private readonly seo = inject(SeoService);

  // Preenchidos pelo roteador (withComponentInputBinding).
  readonly categoria = input<string>();
  readonly tag = input<string>();
  readonly q = input<string>();
  readonly ordem = input<string>();
  readonly pagina = input<string>();

  protected readonly sortOptions = this.repository.hasViewCounts
    ? SORT_OPTIONS
    : SORT_OPTIONS.filter((o) => o.value !== 'popular');
  protected readonly searchControl = new FormControl('', { nonNullable: true });

  protected readonly query = computed<PostQuery>(() => ({
    category: this.categoria() || undefined,
    tag: this.tag() || undefined,
    search: this.q() || undefined,
    sort: SORT_OPTIONS.some((o) => o.value === this.ordem()) ? (this.ordem() as PostSort) : 'recent',
    page: Number(this.pagina()) > 0 ? Number(this.pagina()) : 1,
  }));

  protected readonly result = toSignal(
    toObservable(this.query).pipe(switchMap((query) => this.repository.list(query))),
  );

  protected readonly filters = toSignal(
    forkJoin({ categories: this.repository.categories(), tags: this.repository.tags() }),
  );

  protected readonly heading = computed(() => {
    const term = this.q();
    if (term) return `Resultados para “${term}”`;
    const category = this.filters()?.categories.find((c) => c.slug === this.categoria());
    if (category) return category.name;
    const tag = this.filters()?.tags.find((t) => t.slug === this.tag());
    if (tag) return `#${tag.name}`;
    return 'Todos os artigos';
  });

  protected readonly hasFilters = computed(() => !!(this.categoria() || this.tag() || this.q()));

  constructor() {
    effect(() => this.searchControl.setValue(this.q() ?? '', { emitEvent: false }));
    effect(() => {
      const query = this.query();
      const params = new URLSearchParams();
      if (query.category) params.set('categoria', query.category);
      if (query.tag) params.set('tag', query.tag);
      if (query.page && query.page > 1) params.set('pagina', String(query.page));
      const search = params.toString();
      this.seo.set({
        title: this.heading(),
        description: this.q()
          ? `Resultados da busca por “${this.q()}”.`
          : 'Lista de artigos do blog, com filtros por categoria e tag.',
        path: search ? `/artigos?${search}` : '/artigos',
        noindex: !!query.search || this.router.url.startsWith('/busca'),
      });
    });
  }

  protected search(event: Event): void {
    event.preventDefault();
    const term = this.searchControl.value.trim();
    void this.router.navigate([], {
      queryParams: { q: term || null, pagina: null },
      queryParamsHandling: 'merge',
    });
  }

  protected changeSort(value: string): void {
    void this.router.navigate([], {
      queryParams: { ordem: value === 'recent' ? null : value, pagina: null },
      queryParamsHandling: 'merge',
    });
  }
}
