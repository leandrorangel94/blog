import { DatePipe, isPlatformBrowser } from '@angular/common';
import { Component, PLATFORM_ID, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { forkJoin, map, of, switchMap } from 'rxjs';
import { CMS_CONFIG } from '../../../environments/cms.config';
import { SITE } from '../../core/config/site.config';
import { PostRepository } from '../../core/data/post.repository';
import { ViewCounter } from '../../core/data/views/view-counter';
import { SeoService } from '../../core/services/seo.service';
import { buildToc } from '../../core/utils/content.utils';
import { buildPostJsonLd, resolvePostSeo } from '../../core/utils/seo.utils';
import { ArticleBody } from '../../shared/components/article-body/article-body';
import { PostCard } from '../../shared/components/post-card/post-card';
import { PostMeta } from '../../shared/components/post-meta/post-meta';
import { ShareButtons } from '../../shared/components/share-buttons/share-buttons';
import { TagList } from '../../shared/components/tag-list/tag-list';
import { Toc } from '../../shared/components/toc/toc';
import { NotFound } from '../not-found/not-found';

const RELATED_COUNT = 3;
const DAY_MS = 24 * 60 * 60 * 1000;

@Component({
  selector: 'app-article',
  imports: [DatePipe, RouterLink, ArticleBody, PostCard, PostMeta, ShareButtons, TagList, Toc, NotFound],
  templateUrl: './article.html',
  styleUrl: './article.scss',
})
export class Article {
  private readonly repository = inject(PostRepository);
  private readonly seo = inject(SeoService);
  private readonly counter = inject(ViewCounter);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private countedSlug: string | null = null;
  private readonly liveViews = signal<{ slug: string; views: number } | null>(null);

  /** Parâmetro de rota `:slug` (withComponentInputBinding). */
  readonly slug = input.required<string>();

  /** undefined = carregando; null = não encontrado. */
  protected readonly state = toSignal(
    toObservable(this.slug).pipe(
      switchMap((slug) => this.repository.getBySlug(slug)),
      switchMap((post) =>
        post
          ? forkJoin({
              related: this.repository.related(post, RELATED_COUNT),
              adjacent: this.repository.adjacent(post),
            }).pipe(map((extra) => ({ post, ...extra })))
          : of(null),
      ),
    ),
  );

  protected readonly toc = computed(() => {
    const state = this.state();
    return state ? buildToc(state.post.content) : [];
  });

  /** Artigo com o total de visualizações atualizado pelo contador (quando ativo). */
  protected readonly post = computed(() => {
    const post = this.state()?.post;
    const live = this.liveViews();
    return post && live?.slug === post.slug ? { ...post, views: live.views } : post;
  });

  protected readonly shareUrl = computed(() => {
    const post = this.state()?.post;
    return post ? resolvePostSeo(post, CMS_CONFIG.siteUrl).url : '';
  });

  protected readonly wasUpdated = computed(() => {
    const post = this.state()?.post;
    return !!post && Date.parse(post.updatedAt) - Date.parse(post.publishedAt) > DAY_MS;
  });

  constructor() {
    // Conta a visita só no navegador (nunca durante o prerender) e uma vez por artigo aberto.
    effect(() => {
      const slug = this.state()?.post.slug;
      if (!slug || !this.isBrowser || !this.counter.enabled || this.countedSlug === slug) return;
      this.countedSlug = slug;
      untracked(() =>
        this.counter.hit(slug).subscribe((views) => {
          if (views !== null) this.liveViews.set({ slug, views });
        }),
      );
    });
    effect(() => {
      const state = this.state();
      if (!state) return;
      const { post } = state;
      const info = resolvePostSeo(post, CMS_CONFIG.siteUrl);
      this.seo.set({
        title: info.title,
        description: info.description,
        path: info.url,
        image: info.image,
        type: 'article',
        article: {
          publishedTime: post.publishedAt,
          modifiedTime: post.updatedAt,
          author: post.author.name,
          section: post.category.name,
          tags: post.tags.map((tag) => tag.name),
        },
        jsonLd: buildPostJsonLd(post, CMS_CONFIG.siteUrl, SITE.name),
      });
    });
  }
}
