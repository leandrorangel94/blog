import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { buildCsp, buildHeadersFile, inlineScriptHashes, originOf } from './security-headers.mjs';

const sha = (text) => `'sha256-${createHash('sha256').update(text, 'utf8').digest('base64')}'`;

describe('security-headers', () => {
  it('gera hash dos scripts inline executáveis e ignora externos, vazios e JSON', () => {
    const html = `
      <script>var a = 1;</script>
      <script type="text/javascript" id="x">b()</script>
      <script src="main.js" type="module"></script>
      <script type="application/ld+json">{"a":1}</script>
      <script id="ng-state" type="application/json">{}</script>
      <script>   </script>`;
    expect([...inlineScriptHashes(html)].sort()).toEqual([sha('var a = 1;'), sha('b()')].sort());
  });

  it('CSP não permite unsafe-inline/unsafe-eval em scripts e bloqueia frames e plugins', () => {
    const csp = buildCsp({ scriptHashes: [sha('x')] });
    const script = csp.split('; ').find((d) => d.startsWith('script-src'));
    expect(script).toBe(`script-src 'self' ${sha('x')}`);
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("base-uri 'self'");
    expect(csp).toContain('frame-src https://www.youtube-nocookie.com');
  });

  it('inclui a origem da API de contador em connect-src só quando é absoluta', () => {
    expect(originOf('https://views.exemplo.com/api')).toBe('https://views.exemplo.com');
    expect(originOf('/api')).toBe('');
    expect(originOf('')).toBe('');
    expect(buildCsp({ scriptHashes: [], connectOrigins: ['https://views.exemplo.com'] })).toContain(
      "connect-src 'self' https://*.apicdn.sanity.io https://views.exemplo.com",
    );
  });

  it('arquivo _headers inclui os cabeçalhos essenciais', () => {
    const file = buildHeadersFile({ scriptHashes: [] });
    for (const name of ['Content-Security-Policy', 'X-Content-Type-Options: nosniff', 'X-Frame-Options: DENY', 'Referrer-Policy', 'Permissions-Policy', 'Strict-Transport-Security']) {
      expect(file).toContain(name);
    }
  });

  it('não depende de domínios externos para estilos e fontes (Google Fonts é hospedado localmente)', () => {
    const csp = buildCsp({ scriptHashes: [] });
    expect(csp).toContain("font-src 'self';");
    expect(csp).not.toContain('googleapis');
    expect(csp).not.toContain('gstatic');
  });

  it('fontes têm cache de 30 dias', () => {
    const file = buildHeadersFile({ scriptHashes: [] });
    expect(file).toContain('/fonts/*\n  Cache-Control: public, max-age=2592000');
  });
});
