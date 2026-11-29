import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const appDir = resolve(import.meta.dirname, '../src/app');
const sourceFiles = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = resolve(dir, e.name);
    if (e.isDirectory()) return sourceFiles(p);
    return /\.(ts|html)$/.test(e.name) && !e.name.endsWith('.spec.ts') ? [p] : [];
  });

describe('ícones Material Symbols', () => {
  it('todo ícone usado nos templates está na lista de icon_names de _fonts.scss', () => {
    const index = readFileSync(resolve(import.meta.dirname, '../src/styles/base/_fonts.scss'), 'utf8');
    const listed = (/icon_names=([a-z_,]+)/.exec(index)?.[1] ?? '').split(',');
    expect(listed.length).toBeGreaterThan(0);
    expect([...listed].sort()).toEqual(listed); // mantém a lista fácil de conferir: ordem alfabética

    const used = new Set();
    for (const file of sourceFiles(appDir)) {
      const text = readFileSync(file, 'utf8');
      for (const m of text.matchAll(/<mat-icon[^>]*>([\s\S]*?)<\/mat-icon\s*>/g)) {
        const body = m[1];
        for (const word of body.matchAll(/[?:]\s*'([a-z_]+)'/g)) used.add(word[1]);
        const plain = body.replace(/\{\{[\s\S]*?\}\}/g, '').trim();
        if (/^[a-z_]+$/.test(plain)) used.add(plain);
      }
      for (const m of text.matchAll(/icon:\s*'([a-z_]+)'/g)) used.add(m[1]);
    }
    expect(used.size).toBeGreaterThanOrEqual(10);
    const missing = [...used].filter((name) => !listed.includes(name));
    expect(missing).toEqual([]);
  });
});
