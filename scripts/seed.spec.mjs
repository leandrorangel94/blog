import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const load = (name) =>
  readFileSync(new URL(`../studio/seed/${name}`, import.meta.url), 'utf8')
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line));

describe('seed das páginas institucionais', () => {
  const docs = load('paginas-rascunho.ndjson');

  it('traz Sobre, Contato e Privacidade, todas como RASCUNHO (não vão ao ar sem revisão)', () => {
    expect(docs.map((d) => d.slug.current).sort()).toEqual(['contato', 'privacidade', 'sobre']);
    for (const doc of docs) {
      expect(doc._type).toBe('page');
      expect(doc._id).toMatch(/^drafts\.page-/);
      expect(doc.title.length).toBeGreaterThan(0);
      expect(doc.metaDescription.length).toBeLessThanOrEqual(160);
    }
  });

  it('blocos têm _key única e texto; só usa estilos que o site renderiza', () => {
    for (const doc of docs) {
      const keys = doc.content.flatMap((b) => [b._key, ...b.children.map((c) => c._key)]);
      expect(new Set(keys).size).toBe(keys.length);
      for (const block of doc.content) {
        expect(['normal', 'h2']).toContain(block.style);
        expect(block.children.every((c) => c.text.trim().length > 0)).toBe(true);
      }
    }
  });

  it('lembra de preencher os dados pessoais (marcador [PREENCHER] em Sobre, Contato e Privacidade)', () => {
    for (const doc of docs) {
      const text = doc.content.flatMap((b) => b.children.map((c) => c.text)).join(' ');
      expect(text).toContain('[PREENCHER');
    }
  });
});
