import { MOCK_POSTS } from '../data/mock/mock-data';
import {
  absoluteUrl,
  buildPostJsonLd,
  buildWebsiteJsonLd,
  isHttpUrl,
  resolvePostSeo,
  serializeJsonLd,
  truncate,
} from './seo.utils';

const SITE_URL = 'https://exemplo.com';

describe('seo.utils', () => {
  it('monta URLs absolutas sem barras duplicadas e mantém URLs completas', () => {
    expect(absoluteUrl('https://exemplo.com/', '/artigo/x')).toBe('https://exemplo.com/artigo/x');
    expect(absoluteUrl('https://exemplo.com', 'artigo/x')).toBe('https://exemplo.com/artigo/x');
    expect(absoluteUrl('https://exemplo.com', 'https://cdn.sanity.io/a.jpg')).toBe('https://cdn.sanity.io/a.jpg');
  });

  it('aceita só http(s) válido como canonical', () => {
    expect(isHttpUrl('https://a.com/x')).toBe(true);
    expect(isHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isHttpUrl('não é url')).toBe(false);
    expect(isHttpUrl(undefined)).toBe(false);
  });

  it('resume textos longos sem cortar palavras e sem passar do limite', () => {
    const long = 'palavra '.repeat(60);
    const result = truncate(long, 100);
    expect(result.length).toBeLessThanOrEqual(100);
    expect(result.endsWith('…')).toBe(true);
    expect(truncate('  curto   texto ')).toBe('curto texto');
  });

  it('serializa JSON-LD sem permitir fechar a tag <script>', () => {
    const out = serializeJsonLd({ name: '</script><script>alert(1)</script>' });
    expect(out).not.toContain('<');
    expect(JSON.parse(out).name).toBe('</script><script>alert(1)</script>');
  });

  it('usa os campos de SEO do CMS quando existem e valida o canonical', () => {
    const base = MOCK_POSTS[0];
    const custom = { ...base, metaTitle: 'Título SEO', metaDescription: 'Descrição SEO', canonicalUrl: 'https://origem.com/post' };
    expect(resolvePostSeo(custom, SITE_URL)).toMatchObject({
      title: 'Título SEO',
      description: 'Descrição SEO',
      url: 'https://origem.com/post',
    });
    const unsafe = { ...base, metaTitle: undefined, metaDescription: undefined, canonicalUrl: 'javascript:alert(1)' };
    expect(resolvePostSeo(unsafe, SITE_URL)).toMatchObject({
      title: base.title,
      url: `${SITE_URL}/artigo/${base.slug}`,
    });
  });

  it('gera BlogPosting com datas, autor, imagem absoluta e publisher', () => {
    const post = MOCK_POSTS[0];
    const ld = buildPostJsonLd(post, SITE_URL, 'Blog');
    expect(ld).toMatchObject({
      '@type': 'BlogPosting',
      headline: post.title,
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
      author: { '@type': 'Person', name: post.author.name },
      publisher: { '@type': 'Organization', name: 'Blog' },
    });
    expect((ld['image'] as string[])[0]).toMatch(/^https?:\/\//);
  });

  it('o headline do BlogPosting (e do RSS) é o título do artigo, não o metaTitle', () => {
    const post = { ...MOCK_POSTS[0], metaTitle: 'Título curto para buscadores' };
    expect(resolvePostSeo(post, SITE_URL).title).toBe('Título curto para buscadores');
    expect(buildPostJsonLd(post, SITE_URL, 'Blog')['headline']).toBe(post.title);
  });

  it('gera WebSite com busca', () => {
    expect(buildWebsiteJsonLd(SITE_URL, 'Blog', 'Desc')).toMatchObject({ '@type': 'WebSite', url: SITE_URL });
  });
});
