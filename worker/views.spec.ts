import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { describe, expect, it, beforeEach } from 'vitest';
import { D1Like, D1StatementLike, RATE_LIMIT_PER_MINUTE, ViewsEnv, handleRequest, isBot } from './views';

/** Adaptador mínimo: expõe um SQLite real (mesmo motor do D1) com a interface usada pelo Worker. */
function createDb(): D1Like {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
  const statement = (sql: string, values: (string | number)[] = []): D1StatementLike => ({
    bind: (...next) => statement(sql, next),
    run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...values).changes) } }),
    first: async <T>() => (db.prepare(sql).get(...values) as T | undefined) ?? null,
    all: async <T>() => ({ results: db.prepare(sql).all(...values) as T[] }),
  });
  return { prepare: (sql) => statement(sql) };
}

const ORIGIN = 'https://blog.test';
const BROWSER_UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130 Safari/537.36';
const NOW = Date.parse('2026-11-28T12:00:00Z');

function post(slug: string, headers: Record<string, string> = {}): Request {
  return new Request(`${ORIGIN}/api/views/${slug}`, {
    method: 'POST',
    headers: { origin: ORIGIN, 'user-agent': BROWSER_UA, 'cf-connecting-ip': '203.0.113.7', ...headers },
  });
}

describe('Worker do contador de visualizações', () => {
  let env: ViewsEnv;
  const call = (request: Request, now = NOW) => handleRequest(request, env, { now: () => now, random: () => 1 });
  const body = async (response: Response) => (await response.json()) as Record<string, unknown>;

  beforeEach(() => {
    env = { DB: createDb(), VIEWS_SALT: 'sal-de-teste' };
  });

  it('conta a primeira visualização e devolve o total', async () => {
    const response = await call(post('meu-artigo'));
    expect(response.status).toBe(200);
    expect(await body(response)).toEqual({ views: 1, counted: true });
    expect(await body(await call(new Request(`${ORIGIN}/api/views/meu-artigo`)))).toEqual({ views: 1 });
  });

  it('não conta o mesmo visitante duas vezes no mesmo dia, mas conta no dia seguinte', async () => {
    await call(post('meu-artigo'));
    expect(await body(await call(post('meu-artigo')))).toEqual({ views: 1, counted: false });
    const nextDay = NOW + 24 * 60 * 60 * 1000;
    expect(await body(await call(post('meu-artigo'), nextDay))).toEqual({ views: 2, counted: true });
  });

  it('conta visitantes diferentes e artigos diferentes separadamente', async () => {
    await call(post('a'));
    await call(post('a', { 'cf-connecting-ip': '203.0.113.8' }));
    await call(post('b'));
    expect(await body(await call(new Request(`${ORIGIN}/api/views/a`)))).toEqual({ views: 2 });
    expect(await body(await call(new Request(`${ORIGIN}/api/views/b`)))).toEqual({ views: 1 });
  });

  it('ignora robôs e user-agent vazio', async () => {
    expect(isBot('Googlebot/2.1')).toBe(true);
    expect(isBot(null)).toBe(true);
    expect(isBot(BROWSER_UA)).toBe(false);
    expect(await body(await call(post('a', { 'user-agent': 'Googlebot/2.1 (+http://www.google.com/bot.html)' })))).toEqual({
      views: 0,
      counted: false,
    });
  });

  it('recusa POST sem Origin ou de outra origem', async () => {
    const noOrigin = new Request(`${ORIGIN}/api/views/a`, { method: 'POST', headers: { 'user-agent': BROWSER_UA } });
    expect((await call(noOrigin)).status).toBe(403);
    expect((await call(post('a', { origin: 'https://malicioso.test' }))).status).toBe(403);
  });

  it('respeita ALLOWED_ORIGIN e responde CORS só para ela', async () => {
    env = { ...env, ALLOWED_ORIGIN: 'https://meu-blog.com' };
    expect((await call(post('a'))).status).toBe(403);
    const ok = await call(post('a', { origin: 'https://meu-blog.com' }));
    expect(ok.status).toBe(200);
    expect(ok.headers.get('access-control-allow-origin')).toBe('https://meu-blog.com');
  });

  it('exige o sal secreto configurado', async () => {
    env = { DB: env.DB };
    expect((await call(post('a'))).status).toBe(500);
  });

  it('valida o slug', async () => {
    expect((await call(post('Meu_Artigo'))).status).toBe(400);
    expect((await call(post('x'.repeat(121)))).status).toBe(400);
    expect((await call(post('%E0%A4%A'))).status).toBe(400);
  });

  it('limita requisições por IP por minuto', async () => {
    for (let i = 0; i < RATE_LIMIT_PER_MINUTE; i++) {
      expect((await call(post(`artigo-${i}`))).status).toBe(200);
    }
    expect((await call(post('artigo-novo'))).status).toBe(429);
    // minuto seguinte libera de novo
    expect((await call(post('artigo-novo'), NOW + 60_000)).status).toBe(200);
  });

  it('lista os mais lidos', async () => {
    await call(post('a'));
    await call(post('b'));
    await call(post('b', { 'cf-connecting-ip': '203.0.113.9' }));
    const top = await body(await call(new Request(`${ORIGIN}/api/top?limit=1`)));
    expect(top).toEqual({ items: [{ slug: 'b', views: 2 }] });
  });

  it('não grava IP nem user-agent no banco', async () => {
    await call(post('a'));
    const seen = await env.DB.prepare('SELECT key FROM seen').all<{ key: string }>();
    expect(seen.results[0].key).toMatch(/^[0-9a-f]{64}$/);
    expect(JSON.stringify(seen.results)).not.toContain('203.0.113.7');
  });

  it('repassa o que não é /api para os assets e responde 404 em rotas desconhecidas', async () => {
    env = { ...env, ASSETS: { fetch: async () => new Response('pagina') } };
    expect(await (await call(new Request(`${ORIGIN}/artigos`))).text()).toBe('pagina');
    expect((await call(new Request(`${ORIGIN}/api/outra`))).status).toBe(404);
    expect((await call(new Request(`${ORIGIN}/api/views/a`, { method: 'DELETE' }))).status).toBe(405);
  });

  describe('consulta em lote e ranking', () => {
    const get = (path: string) => call(new Request(`${ORIGIN}${path}`));

    it('devolve as visualizações de vários artigos (0 para os sem registro)', async () => {
      await call(post('a'));
      await call(post('b', { 'cf-connecting-ip': '203.0.113.8' }));
      await call(post('a', { 'cf-connecting-ip': '203.0.113.8' }));
      const response = await get('/api/views?slugs=a,b,c,a');
      expect(response.status).toBe(200);
      expect(await body(response)).toEqual({ views: { a: 2, b: 1, c: 0 } });
    });

    it.each(['', 'a,,B', 'a,../x', 'x'.repeat(121)])('recusa slugs inválidos (%s)', async (slugs) => {
      expect((await get(`/api/views?slugs=${encodeURIComponent(slugs)}`)).status).toBe(400);
    });

    it('recusa mais de 100 artigos por consulta', async () => {
      const many = Array.from({ length: 101 }, (_, i) => `s${i}`).join(',');
      expect((await get(`/api/views?slugs=${many}`)).status).toBe(400);
      const ok = Array.from({ length: 100 }, (_, i) => `s${i}`).join(',');
      expect((await get(`/api/views?slugs=${ok}`)).status).toBe(200);
    });

    it('ranking aceita até 100 itens e ordena do mais lido para o menos lido', async () => {
      await call(post('pouco'));
      await call(post('muito'));
      await call(post('muito', { 'cf-connecting-ip': '203.0.113.9' }));
      const response = await get('/api/top?limit=500');
      expect(response.status).toBe(200);
      const { items } = (await body(response)) as { items: { slug: string; views: number }[] };
      expect(items.map((i) => i.slug)).toEqual(['muito', 'pouco']);
    });
  });

  describe('arquivos estáticos e fallback', () => {
    /** Simula o Workers Assets: só "/" e "/artigos" e a casca do Angular existem. */
    const assets = (redirectShell = false) => ({
      fetch: async (request: Request): Promise<Response> => {
        const { pathname } = new URL(request.url);
        if (pathname === '/artigos') return new Response('feed');
        if (pathname === '/index.csr.html') {
          return redirectShell ? new Response(null, { status: 307, headers: { location: '/index.csr' } }) : new Response('casca');
        }
        if (pathname === '/index.csr') return new Response('casca');
        return new Response('nao', { status: 404 });
      },
    });
    const get = (path: string, method = 'GET') => call(new Request(`${ORIGIN}${path}`, { method }));

    it('rotas só de navegador recebem a casca do Angular com status 200', async () => {
      env = { ...env, ASSETS: assets() };
      for (const path of ['/admin', '/categorias/dev', '/tags/angular/']) {
        const response = await get(path);
        expect(response.status).toBe(200);
        expect(await response.text()).toBe('casca');
      }
    });

    it('página desconhecida recebe a casca com status 404', async () => {
      env = { ...env, ASSETS: assets() };
      const response = await get('/nao-existe');
      expect(response.status).toBe(404);
      expect(await response.text()).toBe('casca');
    });

    it('segue um redirecionamento da casca (html_handling do Workers Assets)', async () => {
      env = { ...env, ASSETS: assets(true) };
      expect((await get('/admin')).status).toBe(200);
      expect(await (await get('/admin')).text()).toBe('casca');
    });

    it('arquivo inexistente com extensão e métodos que não são GET continuam 404 sem a casca', async () => {
      env = { ...env, ASSETS: assets() };
      const missing = await get('/sumiu.js');
      expect(missing.status).toBe(404);
      expect(await missing.text()).toBe('nao');
      expect((await get('/admin', 'POST')).status).toBe(404);
    });

    it('sem a casca disponível, devolve o 404 original', async () => {
      env = { ...env, ASSETS: { fetch: async () => new Response('nao', { status: 404 }) } };
      expect(await (await get('/admin')).text()).toBe('nao');
    });
  });
});
