import { describe, expect, it } from 'vitest';
import { PAGE_PATHS, buildRobots, buildRss, buildSitemap, escapeXml, extractJsonLd, toPostEntry } from './seo-files.mjs';

const html = (json) => `<html><head><script id="seo-json-ld" type="application/ld+json">${json}</script></head></html>`;
const post = { '@type': 'BlogPosting', headline: 'A & B <tags>', description: 'Resumo', datePublished: '2026-10-01T10:00:00Z', dateModified: '2026-10-05T10:00:00Z', articleSection: 'Dev' };
const site = { name: 'Blog', url: 'https://exemplo.com', description: 'Desc' };

describe('seo-files', () => {
  it('escapa XML', () => {
    expect(escapeXml(`<a href="x">&'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;&amp;&apos;&lt;/a&gt;');
  });

  it('extrai JSON-LD (inclusive com < escapado) e ignora JSON inválido', () => {
    const escaped = JSON.stringify(post).replace(/</g, '\\u003c');
    expect(extractJsonLd(html(escaped))[0].headline).toBe('A & B <tags>');
    expect(extractJsonLd(html('{quebrado'))).toEqual([]);
  });

  it('converte BlogPosting em item e ignora outras páginas', () => {
    const entry = toPostEntry(html(JSON.stringify(post)), 'meu-post', site.url);
    expect(entry).toMatchObject({ url: 'https://exemplo.com/artigo/meu-post', title: 'A & B <tags>', category: 'Dev' });
    expect(toPostEntry(html(JSON.stringify({ '@type': 'WebSite' })), 'x', site.url)).toBeNull();
  });

  it('gera sitemap com páginas fixas e artigos', () => {
    const entry = toPostEntry(html(JSON.stringify(post)), 'meu-post', site.url);
    const xml = buildSitemap(site.url, [entry]);
    expect(xml).toContain('<loc>https://exemplo.com/</loc>');
    expect(xml).toContain('<loc>https://exemplo.com/artigo/meu-post</loc>');
    expect(xml).toContain('<lastmod>2026-10-05T10:00:00Z</lastmod>');
    expect(xml).not.toContain('/admin');
  });

  it('gera RSS válido, escapado, ordenado e limitado', () => {
    const mk = (n) => ({ slug: `p${n}`, url: `https://exemplo.com/artigo/p${n}`, title: `T${n} & co`, description: 'd', publishedAt: `2026-10-0${n}T10:00:00Z`, updatedAt: `2026-10-0${n}T10:00:00Z`, category: '' });
    const xml = buildRss(site, [mk(1), mk(3), mk(2)], 2);
    expect(xml).toContain('<title>T3 &amp; co</title>');
    expect(xml.indexOf('T3')).toBeLessThan(xml.indexOf('T2'));
    expect(xml).not.toContain('T1 &amp; co');
    expect(xml).toContain('rel="self"');
    expect(xml).toContain('<pubDate>Sat, 03 Oct 2026 10:00:00 GMT</pubDate>');
  });

  it('robots bloqueia painel e busca e aponta o sitemap', () => {
    const robots = buildRobots(site.url);
    expect(robots).toContain('Disallow: /admin');
    expect(robots).toContain('Sitemap: https://exemplo.com/sitemap.xml');
  });

  it('sitemap inclui as páginas institucionais informadas e nenhuma outra', () => {
    const xml = buildSitemap(site.url, [], ['/sobre', '/privacidade']);
    expect(xml).toContain('<loc>https://exemplo.com/sobre</loc>');
    expect(xml).toContain('<loc>https://exemplo.com/privacidade</loc>');
    expect(xml).not.toContain('/contato');
    expect(PAGE_PATHS).toEqual(['/sobre', '/contato', '/privacidade']);
  });
});
