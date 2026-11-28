// Gera sitemap.xml, rss.xml e robots.txt a partir do HTML já prerenderizado (JSON-LD de cada página).
// Assim funciona com qualquer fonte de dados (exemplo ou Sanity), sem acessar a rede.

/** Escapa texto para XML. */
export function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/** Extrai todos os blocos JSON-LD de um HTML. Blocos inválidos são ignorados. */
export function extractJsonLd(html) {
  const found = [];
  const pattern = /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi;
  for (const match of html.matchAll(pattern)) {
    try {
      found.push(JSON.parse(match[1]));
    } catch {
      // ignora JSON-LD malformado
    }
  }
  return found;
}

/** Converte o JSON-LD de um artigo em um item simples (ou null se não for BlogPosting). */
export function toPostEntry(html, slug, siteUrl) {
  const post = extractJsonLd(html).find((item) => item['@type'] === 'BlogPosting');
  if (!post) return null;
  return {
    slug,
    url: `${siteUrl}/artigo/${slug}`,
    title: String(post.headline ?? slug),
    description: String(post.description ?? ''),
    publishedAt: String(post.datePublished ?? ''),
    updatedAt: String(post.dateModified ?? post.datePublished ?? ''),
    category: post.articleSection ? String(post.articleSection) : '',
  };
}

const STATIC_PATHS = ['/', '/artigos', '/categorias', '/tags'];

/** Páginas institucionais (Sobre, Contato, Privacidade): entram no sitemap só se foram publicadas (sem noindex). */
export const PAGE_PATHS = ['/sobre', '/contato', '/privacidade'];

export function buildSitemap(siteUrl, posts, extraPaths = []) {
  const newest = posts.map((p) => p.updatedAt).filter(Boolean).sort().at(-1);
  const urls = [
    ...[...STATIC_PATHS, ...extraPaths].map((path) => ({ loc: `${siteUrl}${path === '/' ? '/' : path}`, lastmod: newest })),
    ...posts.map((p) => ({ loc: p.url, lastmod: p.updatedAt })),
  ];
  const body = urls
    .map(
      ({ loc, lastmod }) =>
        `  <url>\n    <loc>${escapeXml(loc)}</loc>${lastmod ? `\n    <lastmod>${escapeXml(lastmod)}</lastmod>` : ''}\n  </url>`,
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

export function buildRss(site, posts, limit = 20) {
  const sorted = [...posts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, limit);
  const items = sorted
    .map((p) => {
      const date = new Date(p.publishedAt);
      return [
        '    <item>',
        `      <title>${escapeXml(p.title)}</title>`,
        `      <link>${escapeXml(p.url)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(p.url)}</guid>`,
        Number.isNaN(date.getTime()) ? '' : `      <pubDate>${date.toUTCString()}</pubDate>`,
        p.category ? `      <category>${escapeXml(p.category)}</category>` : '',
        `      <description>${escapeXml(p.description)}</description>`,
        '    </item>',
      ]
        .filter(Boolean)
        .join('\n');
    })
    .join('\n');
  const lastBuild = sorted[0] ? new Date(sorted[0].updatedAt || sorted[0].publishedAt) : null;
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(site.name)}</title>
    <link>${escapeXml(site.url)}</link>
    <description>${escapeXml(site.description)}</description>
    <language>pt-BR</language>
    <atom:link href="${escapeXml(`${site.url}/rss.xml`)}" rel="self" type="application/rss+xml" />${
      lastBuild && !Number.isNaN(lastBuild.getTime()) ? `\n    <lastBuildDate>${lastBuild.toUTCString()}</lastBuildDate>` : ''
    }
${items}
  </channel>
</rss>
`;
}

export function buildRobots(siteUrl) {
  return `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /busca\n\nSitemap: ${siteUrl}/sitemap.xml\n`;
}
