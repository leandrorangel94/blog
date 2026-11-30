import { Post } from '../models/post.model';

/** Objeto JSON-LD (schema.org). */
export type JsonLd = Readonly<Record<string, unknown>>;

/** Tamanho recomendado da meta description (buscadores cortam acima disso). */
export const DESCRIPTION_MAX = 160;

/** Junta o endereço do site com um caminho. URLs absolutas http(s) são mantidas. */
export function absoluteUrl(siteUrl: string, pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const base = siteUrl.replace(/\/+$/, '');
  return `${base}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`;
}

/** Aceita só http(s) válidos (usado para o canonical vindo do CMS). */
export function isHttpUrl(value: string | undefined): value is string {
  if (!value) return false;
  try {
    const { protocol } = new URL(value);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
}

/** Resume o texto em uma linha, sem cortar palavras no meio. */
export function truncate(text: string, max = DESCRIPTION_MAX): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[.,;:!?-]+$/, '')}…`;
}

const BACKSLASH = String.fromCharCode(92);
/** U+2028 e U+2029 quebram scripts em alguns navegadores. */
const LINE_SEPARATORS = new RegExp(`[${String.fromCharCode(0x2028)}${String.fromCharCode(0x2029)}]`, 'g');

/** Serializa JSON-LD de forma segura para ficar dentro de <script> (evita fechar a tag). */
export function serializeJsonLd(data: JsonLd): string {
  return JSON.stringify(data)
    .replace(/</g, `${BACKSLASH}u003c`)
    .replace(LINE_SEPARATORS, (char) => `${BACKSLASH}u${char.charCodeAt(0).toString(16)}`);
}

export interface PostSeo {
  readonly title: string;
  readonly description: string;
  readonly url: string;
  readonly image: string;
}

/** Resolve título, descrição, URL canônica e imagem de um artigo (campos de SEO do CMS têm prioridade). */
export function resolvePostSeo(post: Post, siteUrl: string): PostSeo {
  return {
    title: post.metaTitle?.trim() || post.title,
    description: truncate(post.metaDescription?.trim() || post.summary),
    url: isHttpUrl(post.canonicalUrl) ? post.canonicalUrl : absoluteUrl(siteUrl, `/artigo/${post.slug}`),
    image: absoluteUrl(siteUrl, post.coverImage.url),
  };
}

export function buildPostJsonLd(post: Post, siteUrl: string, siteName: string): JsonLd {
  const seo = resolvePostSeo(post, siteUrl);
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    // O título do artigo (também usado no RSS); o metaTitle, mais curto, vale só para <title> e Open Graph.
    headline: post.title,
    description: seo.description,
    image: [seo.image],
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    mainEntityOfPage: { '@type': 'WebPage', '@id': seo.url },
    url: seo.url,
    inLanguage: 'pt-BR',
    articleSection: post.category.name,
    keywords: post.tags.map((tag) => tag.name).join(', '),
    author: { '@type': 'Person', name: post.author.name },
    publisher: { '@type': 'Organization', name: siteName },
  };
}

export function buildWebsiteJsonLd(siteUrl: string, siteName: string, description: string): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteName,
    url: siteUrl,
    description,
    inLanguage: 'pt-BR',
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${siteUrl}/busca?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  };
}
