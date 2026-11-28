// Executado após `ng build`: cria sitemap.xml, rss.xml e robots.txt em dist/blog/browser.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAGE_PATHS, buildRobots, buildRss, buildSitemap, extractJsonLd, toPostEntry } from './seo-files.mjs';
import { buildHeadersFile, inlineScriptHashes, originOf } from './security-headers.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const browserDir = resolve(root, 'dist/blog/browser');
const articlesDir = resolve(browserDir, 'artigo');
const homeFile = resolve(browserDir, 'index.html');

if (!existsSync(homeFile)) {
  console.error('[seo] dist/blog/browser/index.html não encontrado. Rode `npm run build` antes.');
  process.exit(1);
}

const website = extractJsonLd(readFileSync(homeFile, 'utf8')).find((item) => item['@type'] === 'WebSite');
if (!website?.url) {
  console.error('[seo] JSON-LD do site não encontrado na página inicial; sitemap e RSS não foram gerados.');
  process.exit(1);
}

const siteUrl = String(website.url).replace(/\/+$/, '');
const slugs = existsSync(articlesDir) ? readdirSync(articlesDir, { withFileTypes: true }).filter((d) => d.isDirectory()) : [];
const posts = slugs
  .map((dir) => {
    const file = resolve(articlesDir, dir.name, 'index.html');
    return existsSync(file) ? toPostEntry(readFileSync(file, 'utf8'), dir.name, siteUrl) : null;
  })
  .filter((post) => post !== null);

const site = { name: String(website.name), url: siteUrl, description: String(website.description ?? '') };
// Páginas institucionais: só as que existem de fato (HTML gerado e sem noindex).
const publishedPages = PAGE_PATHS.filter((path) => {
  const file = resolve(browserDir, path.slice(1), 'index.html');
  if (!existsSync(file)) return false;
  const robots = /<meta\b[^>]*\bname="robots"[^>]*>/i.exec(readFileSync(file, 'utf8'));
  return !robots || !/noindex/i.test(robots[0]);
});
writeFileSync(resolve(browserDir, 'sitemap.xml'), buildSitemap(siteUrl, posts, publishedPages));
writeFileSync(resolve(browserDir, 'rss.xml'), buildRss(site, posts));
writeFileSync(resolve(browserDir, 'robots.txt'), buildRobots(siteUrl));
console.log(`[seo] sitemap.xml, rss.xml e robots.txt gerados (${posts.length} artigos, ${publishedPages.length} páginas, ${siteUrl}).`);

// Cabeçalhos de segurança (CSP por hash dos scripts inline de todas as páginas prerenderizadas).
function htmlFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(path);
    return entry.name.endsWith('.html') ? [path] : [];
  });
}
const scriptHashes = new Set();
for (const file of htmlFiles(browserDir)) {
  for (const hash of inlineScriptHashes(readFileSync(file, 'utf8'))) scriptHashes.add(hash);
}
const configFile = resolve(root, 'src/environments/cms.config.ts');
const viewsApiUrl = existsSync(configFile) ? (/viewsApiUrl:\s*'([^']*)'/.exec(readFileSync(configFile, 'utf8'))?.[1] ?? '') : '';
writeFileSync(
  resolve(browserDir, '_headers'),
  buildHeadersFile({ scriptHashes: [...scriptHashes], connectOrigins: [originOf(viewsApiUrl)] }),
);
console.log(`[seo] _headers gerado (${scriptHashes.size} scripts inline liberados por hash).`);
