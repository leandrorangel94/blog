import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { renderWranglerConfig } from './wrangler-config.mjs';

const template = readFileSync(new URL('../worker/wrangler.example.jsonc', import.meta.url), 'utf8');
const ID = '0b1c2d3e-4f50-6172-8394-a5b6c7d8e9f0';

describe('wrangler-config', () => {
  it('preenche ID do banco e origem permitida', () => {
    const out = renderWranglerConfig(template, { databaseId: ID, siteUrl: 'https://meu-blog.com/' });
    expect(out).toContain(`"database_id": "${ID}"`);
    expect(out).toContain('"ALLOWED_ORIGIN": "https://meu-blog.com"');
    expect(out).not.toContain('PREENCHER');
  });

  it.each([undefined, '', 'abc', '123'])('recusa D1_DATABASE_ID inválido (%s)', (databaseId) => {
    expect(() => renderWranglerConfig(template, { databaseId, siteUrl: 'https://x.com' })).toThrow(/D1_DATABASE_ID/);
  });

  it.each([undefined, '', 'meu-blog.com', 'http://meu-blog.com', 'javascript:1'])('recusa SITE_URL inválido (%s)', (siteUrl) => {
    expect(() => renderWranglerConfig(template, { databaseId: ID, siteUrl })).toThrow(/SITE_URL/);
  });
});
