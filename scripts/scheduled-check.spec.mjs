import { describe, expect, it } from 'vitest';
import { WINDOW_HOURS, buildDueQuery, isDue } from './scheduled-check.mjs';

describe('scheduled-check (deploy diário agendado)', () => {
  it('monta a consulta com a janela de tempo', () => {
    const now = new Date('2026-12-01T11:00:00.000Z');
    const query = buildDueQuery(now);
    expect(query).toContain('_type == "post"');
    expect(query).toContain('publishedAt <= "2026-12-01T11:00:00.000Z"');
    const from = new Date(now.getTime() - WINDOW_HOURS * 3_600_000).toISOString();
    expect(query).toContain(`publishedAt > "${from}"`);
  });

  it('a janela cobre um dia inteiro com folga', () => {
    expect(WINDOW_HOURS).toBeGreaterThan(24);
  });

  it('só dispensa o deploy quando a consulta confirma que não há artigos novos', () => {
    expect(isDue(0)).toBe(false);
    expect(isDue(1)).toBe(true);
    expect(isDue(3)).toBe(true);
  });

  it('se a resposta for inválida, faz o deploy por segurança', () => {
    expect(isDue(undefined)).toBe(true);
    expect(isDue(null)).toBe(true);
    expect(isDue(Number.NaN)).toBe(true);
  });
});
