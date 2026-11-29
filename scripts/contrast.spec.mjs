// Garante o contraste (WCAG 2.2 AA) das cores do tema a partir dos próprios tokens, nos dois temas.
// Se alguém trocar uma cor em src/styles/abstracts/_tokens.scss e ela deixar de ser acessível, este teste falha.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const scss = readFileSync(resolve(import.meta.dirname, '../src/styles/abstracts/_tokens.scss'), 'utf8');
const pair = /--blog-([a-z-]+):\s*light-dark\(\s*(#[0-9a-fA-F]{6})\s*,\s*(#[0-9a-fA-F]{6})\s*\)/g;
const tokens = { light: {}, dark: {} };
for (const [, name, light, dark] of scss.matchAll(pair)) {
  tokens.light[name] = light;
  tokens.dark[name] = dark;
}

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

describe.each(['light', 'dark'])('contraste dos tokens (tema %s)', (theme) => {
  const t = tokens[theme];
  const backgrounds = ['bg', 'surface', 'surface-muted'];

  it('lê todos os tokens de cor', () => {
    for (const name of ['bg', 'surface', 'surface-muted', 'border', 'border-strong', 'text', 'text-muted', 'accent', 'accent-contrast']) {
      expect(t[name], name).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it.each(['text', 'text-muted', 'accent'])('texto "%s" tem ao menos 4,5:1 sobre cada fundo', (name) => {
    for (const bg of backgrounds) expect(contrast(t[name], t[bg]), `${name} sobre ${bg}`).toBeGreaterThanOrEqual(4.5);
  });

  it('texto sobre o fundo de destaque tem ao menos 4,5:1', () => {
    expect(contrast(t['accent-contrast'], t.accent)).toBeGreaterThanOrEqual(4.5);
  });

  it('anel de foco (destaque) e limite de campos têm ao menos 3:1 sobre cada fundo', () => {
    for (const bg of backgrounds) {
      expect(contrast(t.accent, t[bg]), `accent sobre ${bg}`).toBeGreaterThanOrEqual(3);
      expect(contrast(t['border-strong'], t[bg]), `border-strong sobre ${bg}`).toBeGreaterThanOrEqual(3);
    }
  });
});
