import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { CMS_CONFIG } from '../../../environments/cms.config';
import { SITE } from '../config/site.config';
import { JsonLd, absoluteUrl, buildWebsiteJsonLd, serializeJsonLd } from '../utils/seo.utils';

export interface SeoPage {
  /** Título da página, sem o nome do site. */
  readonly title: string;
  readonly description: string;
  /** Caminho interno (ex.: "/artigo/meu-post") ou URL canônica absoluta. */
  readonly path: string;
  /** URL absoluta da imagem de compartilhamento. */
  readonly image?: string;
  readonly type?: 'website' | 'article';
  readonly noindex?: boolean;
  readonly jsonLd?: JsonLd;
  readonly article?: {
    readonly publishedTime: string;
    readonly modifiedTime: string;
    readonly author: string;
    readonly section: string;
    readonly tags: readonly string[];
  };
}

const JSON_LD_ID = 'seo-json-ld';

/**
 * Centraliza title, meta description, canonical, Open Graph, Twitter Card e JSON-LD.
 * Funciona no servidor (prerender), por isso os valores já saem no HTML estático.
 */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly meta = inject(Meta);
  private readonly titleService = inject(Title);
  private readonly document = inject(DOCUMENT);

  private readonly siteUrl = CMS_CONFIG.siteUrl;

  /**
   * Valores padrão de cada rota (aplicados pela estratégia de título do roteador).
   * Páginas com dados próprios (artigo, feed) sobrescrevem depois.
   */
  applyRouteDefaults(url: string, routeTitle: string | undefined): void {
    const path = url.split(/[?#]/)[0] || '/';
    const isHome = path === '/';
    this.set({
      title: isHome ? SITE.name : (routeTitle ?? SITE.name),
      description: SITE.tagline,
      path,
      noindex: path.startsWith('/busca'),
      jsonLd: isHome ? buildWebsiteJsonLd(this.siteUrl, SITE.name, SITE.tagline) : undefined,
    });
  }

  set(page: SeoPage): void {
    const isSiteTitle = page.title === SITE.name;
    const fullTitle = isSiteTitle ? `${SITE.name} — ${SITE.tagline}` : `${page.title} | ${SITE.name}`;
    const shareTitle = isSiteTitle ? fullTitle : page.title;
    const url = absoluteUrl(this.siteUrl, page.path);

    this.titleService.setTitle(fullTitle);
    this.upsert('name', 'description', page.description);
    this.upsert('name', 'robots', page.noindex ? 'noindex, follow' : null);

    this.upsert('property', 'og:site_name', SITE.name);
    this.upsert('property', 'og:locale', 'pt_BR');
    this.upsert('property', 'og:type', page.type ?? 'website');
    this.upsert('property', 'og:title', shareTitle);
    this.upsert('property', 'og:description', page.description);
    this.upsert('property', 'og:url', url);
    this.upsert('property', 'og:image', page.image ?? null);

    this.upsert('name', 'twitter:card', page.image ? 'summary_large_image' : 'summary');
    this.upsert('name', 'twitter:title', shareTitle);
    this.upsert('name', 'twitter:description', page.description);
    this.upsert('name', 'twitter:image', page.image ?? null);

    const article = page.article;
    this.upsert('property', 'article:published_time', article?.publishedTime ?? null);
    this.upsert('property', 'article:modified_time', article?.modifiedTime ?? null);
    this.upsert('property', 'article:author', article?.author ?? null);
    this.upsert('property', 'article:section', article?.section ?? null);
    this.setArticleTags(article?.tags ?? []);

    this.setCanonical(url);
    this.setJsonLd(page.jsonLd);
  }

  /** Marca a página atual como não indexável (ex.: 404). */
  markNoIndex(): void {
    this.upsert('name', 'robots', 'noindex, follow');
  }

  private upsert(attr: 'name' | 'property', key: string, content: string | null): void {
    const selector = `${attr}="${key}"`;
    if (content === null || content === '') {
      this.meta.removeTag(selector);
      return;
    }
    this.meta.updateTag({ [attr]: key, content }, selector);
  }

  private setArticleTags(tags: readonly string[]): void {
    this.document.head.querySelectorAll('meta[property="article:tag"]').forEach((node) => node.remove());
    for (const tag of tags) this.meta.addTag({ property: 'article:tag', content: tag });
  }

  private setCanonical(url: string): void {
    let link = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }

  private setJsonLd(data: JsonLd | undefined): void {
    this.document.getElementById(JSON_LD_ID)?.remove();
    if (!data) return;
    const script = this.document.createElement('script');
    script.id = JSON_LD_ID;
    script.type = 'application/ld+json';
    script.textContent = serializeJsonLd(data);
    this.document.head.appendChild(script);
  }
}
