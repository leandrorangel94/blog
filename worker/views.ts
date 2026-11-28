/**
 * API do contador de visualizações (Cloudflare Workers + D1).
 *
 *   GET  /api/views/:slug  -> { views }
 *   POST /api/views/:slug  -> registra 1 visualização (com proteções) e devolve { views, counted }
 *   GET  /api/views?slugs=a,b -> { views: { a: 3, b: 0 } } (em lote, até 100)
 *   GET  /api/top?limit=N  -> { items: [{ slug, views }] } (até 100)
 *
 * Privacidade: IP e user-agent são usados só para gerar um hash diário (com sal secreto) e
 * nunca são gravados.
 */

export interface D1StatementLike {
  bind(...values: (string | number)[]): D1StatementLike;
  run(): Promise<{ meta: { changes: number } }>;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
}

export interface D1Like {
  prepare(sql: string): D1StatementLike;
}

export interface ViewsEnv {
  readonly DB: D1Like;
  /** Segredo (wrangler secret put VIEWS_SALT). Sem ele o POST é recusado. */
  readonly VIEWS_SALT?: string;
  /** Origem permitida para POST (ex.: https://meu-blog.com). Padrão: a própria origem do Worker. */
  readonly ALLOWED_ORIGIN?: string;
  /** Binding de assets estáticos (Workers Static Assets). */
  readonly ASSETS?: { fetch(request: Request): Promise<Response> };
}

export interface HandlerOptions {
  readonly now?: () => number;
  readonly random?: () => number;
  readonly waitUntil?: (promise: Promise<unknown>) => void;
}

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const SLUG_MAX_LENGTH = 120;
/** Máximo de registros por IP por minuto. */
export const RATE_LIMIT_PER_MINUTE = 20;
const TOP_MAX = 100;
/** Máximo de artigos por consulta em lote (GET /api/views?slugs=...). */
export const BULK_MAX = 100;
const BOT_PATTERN =
  /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|curl|wget|python-requests|httpx|axios|go-http-client|node-fetch|java\//i;

export function isBot(userAgent: string | null): boolean {
  return !userAgent || BOT_PATTERN.test(userAgent);
}

async function sha256Hex(value: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('');
}

function json(body: unknown, status: number, env: ViewsEnv, request: Request): Response {
  const headers = new Headers({
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  });
  const origin = request.headers.get('origin');
  if (origin && env.ALLOWED_ORIGIN && origin === env.ALLOWED_ORIGIN) {
    headers.set('access-control-allow-origin', origin);
    headers.set('vary', 'origin');
  }
  return new Response(JSON.stringify(body), { status, headers });
}

async function readViews(env: ViewsEnv, slug: string): Promise<number> {
  const row = await env.DB.prepare('SELECT count FROM views WHERE slug = ?').bind(slug).first<{ count: number }>();
  return row?.count ?? 0;
}

async function register(request: Request, env: ViewsEnv, slug: string, options: HandlerOptions): Promise<Response> {
  // Origem: navegadores sempre enviam Origin em POST; chamadas sem ela (curl, scripts) são recusadas.
  const origin = request.headers.get('origin');
  const expected = env.ALLOWED_ORIGIN ?? new URL(request.url).origin;
  if (origin !== expected) return json({ error: 'origem não permitida' }, 403, env, request);

  if (!env.VIEWS_SALT) return json({ error: 'VIEWS_SALT não configurado' }, 500, env, request);

  if (isBot(request.headers.get('user-agent'))) {
    return json({ views: await readViews(env, slug), counted: false }, 200, env, request);
  }

  const now = options.now?.() ?? Date.now();
  const day = new Date(now).toISOString().slice(0, 10);
  const minute = Math.floor(now / 60_000);
  const ip = request.headers.get('cf-connecting-ip') ?? 'desconhecido';
  const userAgent = request.headers.get('user-agent') ?? '';

  // Limite por minuto (aproximado; protege contra repetição em massa).
  const rateKey = await sha256Hex(`${env.VIEWS_SALT}|rate|${ip}|${minute}`);
  const rate = await env.DB.prepare(
    'INSERT INTO rate (key, bucket, n) VALUES (?, ?, 1) ON CONFLICT(key) DO UPDATE SET n = n + 1 RETURNING n',
  )
    .bind(rateKey, minute)
    .first<{ n: number }>();
  if ((rate?.n ?? 1) > RATE_LIMIT_PER_MINUTE) {
    return json({ error: 'muitas requisições' }, 429, env, request);
  }

  // Dedupe: um registro por visitante, artigo e dia.
  const seenKey = await sha256Hex(`${env.VIEWS_SALT}|seen|${day}|${ip}|${userAgent}|${slug}`);
  const inserted = await env.DB.prepare('INSERT OR IGNORE INTO seen (key, day) VALUES (?, ?)').bind(seenKey, day).run();
  if (inserted.meta.changes === 0) {
    return json({ views: await readViews(env, slug), counted: false }, 200, env, request);
  }

  const updated = await env.DB.prepare(
    'INSERT INTO views (slug, count) VALUES (?, 1) ON CONFLICT(slug) DO UPDATE SET count = count + 1 RETURNING count',
  )
    .bind(slug)
    .first<{ count: number }>();

  // Limpeza ocasional de registros antigos (mantém o banco pequeno e dentro do plano gratuito).
  if ((options.random?.() ?? Math.random()) < 0.02) {
    const cleanup = Promise.all([
      env.DB.prepare('DELETE FROM seen WHERE day < ?').bind(day).run(),
      env.DB.prepare('DELETE FROM rate WHERE bucket < ?').bind(minute - 5).run(),
    ]);
    if (options.waitUntil) options.waitUntil(cleanup);
    else await cleanup;
  }

  return json({ views: updated?.count ?? 1, counted: true }, 200, env, request);
}

/** Rotas que o Angular só renderiza no navegador (não existem como HTML estático). */
const CLIENT_ROUTES = /^\/(admin|categorias\/[^/]+|tags\/[^/]+)\/?$/;

/**
 * Serve os arquivos do build. Se o arquivo não existir e for uma navegação (sem extensão), entrega a "casca" do
 * Angular (index.csr.html), que monta a página no navegador: status 200 para as rotas só de cliente e 404 para
 * o resto (o Angular mostra a página "não encontrada").
 */
export async function serveAsset(request: Request, env: ViewsEnv): Promise<Response> {
  if (!env.ASSETS) return new Response('Não encontrado', { status: 404 });
  const response = await env.ASSETS.fetch(request);
  const { pathname } = new URL(request.url);
  const isNavigation = (request.method === 'GET' || request.method === 'HEAD') && !/\.[a-z0-9]+$/i.test(pathname);
  if (response.status !== 404 || !isNavigation) return response;

  let shell = await env.ASSETS.fetch(new Request(new URL('/index.csr.html', request.url), request));
  // O Workers Assets pode redirecionar "/x.html" para "/x"; segue uma vez.
  const location = shell.headers.get('location');
  if (shell.status >= 300 && shell.status < 400 && location) {
    shell = await env.ASSETS.fetch(new Request(new URL(location, request.url), request));
  }
  if (!shell.ok) return response;
  return new Response(shell.body, {
    status: CLIENT_ROUTES.test(pathname) ? 200 : 404,
    headers: shell.headers,
  });
}

export async function handleRequest(request: Request, env: ViewsEnv, options: HandlerOptions = {}): Promise<Response> {
  const url = new URL(request.url);

  if (!url.pathname.startsWith('/api/')) return serveAsset(request, env);

  if (request.method === 'OPTIONS') {
    const headers = new Headers({ allow: 'GET, POST, OPTIONS' });
    const origin = request.headers.get('origin');
    if (origin && env.ALLOWED_ORIGIN && origin === env.ALLOWED_ORIGIN) {
      headers.set('access-control-allow-origin', origin);
      headers.set('access-control-allow-methods', 'GET, POST, OPTIONS');
      headers.set('access-control-allow-headers', 'content-type');
      headers.set('access-control-max-age', '86400');
    }
    return new Response(null, { status: 204, headers });
  }

  if (url.pathname === '/api/top' && request.method === 'GET') {
    const requested = Number(url.searchParams.get('limit'));
    const limit = Number.isInteger(requested) && requested > 0 ? Math.min(requested, TOP_MAX) : 5;
    const { results } = await env.DB.prepare('SELECT slug, count AS views FROM views ORDER BY count DESC, slug LIMIT ?')
      .bind(limit)
      .all<{ slug: string; views: number }>();
    return json({ items: results }, 200, env, request);
  }

  if (url.pathname === '/api/views' && request.method === 'GET') {
    const slugs = [...new Set((url.searchParams.get('slugs') ?? '').split(',').filter(Boolean))];
    if (slugs.length === 0 || slugs.length > BULK_MAX || slugs.some((s) => s.length > SLUG_MAX_LENGTH || !SLUG_PATTERN.test(s))) {
      return json({ error: 'slugs inválidos' }, 400, env, request);
    }
    const placeholders = slugs.map(() => '?').join(',');
    const { results } = await env.DB.prepare(`SELECT slug, count FROM views WHERE slug IN (${placeholders})`)
      .bind(...slugs)
      .all<{ slug: string; count: number }>();
    const found = new Map(results.map((row) => [row.slug, row.count]));
    return json({ views: Object.fromEntries(slugs.map((slug) => [slug, found.get(slug) ?? 0])) }, 200, env, request);
  }

  const match = /^\/api\/views\/([^/]+)$/.exec(url.pathname);
  if (!match) return json({ error: 'não encontrado' }, 404, env, request);

  let slug: string;
  try {
    slug = decodeURIComponent(match[1]);
  } catch {
    return json({ error: 'slug inválido' }, 400, env, request);
  }
  if (slug.length > SLUG_MAX_LENGTH || !SLUG_PATTERN.test(slug)) {
    return json({ error: 'slug inválido' }, 400, env, request);
  }

  if (request.method === 'GET') return json({ views: await readViews(env, slug) }, 200, env, request);
  if (request.method === 'POST') return register(request, env, slug, options);
  return json({ error: 'método não permitido' }, 405, env, request);
}
