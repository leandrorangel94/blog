import { describe, expect, it } from 'vitest';
import { CATEGORIES, convert, markdownToBlocks, parseFrontMatter, parseInline, slugify, validatePost } from './post-to-ndjson.mjs';

const FRONT = `---
title: Docker na prática
slug: docker-na-pratica
summary: Como montar uma imagem enxuta.
category: Ferramentas
tags: [Docker, Angular]
publishedAt: 2026-12-02T10:00:00.000Z
metaDescription: Do Dockerfile ao Compose com cache de camadas.
coverAlt: Contêineres empilhados
---
`;

const make = (body, front = FRONT) => convert(front + body);

describe('post-to-ndjson (Markdown → rascunho do Sanity)', () => {
  it('lê os metadados, inclusive a lista de tags', () => {
    const { meta, body } = parseFrontMatter(FRONT + 'Olá');
    expect(meta).toMatchObject({ title: 'Docker na prática', category: 'Ferramentas', tags: ['Docker', 'Angular'] });
    expect(body).toBe('Olá');
    expect(() => parseFrontMatter('sem metadados')).toThrow(/metadados/);
  });

  it('slugify remove acentos', () => {
    expect(slugify('Programação Reativa')).toBe('programacao-reativa');
    expect(slugify('C# e .NET')).toBe('c-e-net');
  });

  it('converte títulos, parágrafos, listas, citação e código', () => {
    const blocks = markdownToBlocks(
      ['## Seção', '', 'Primeira linha', 'segunda linha.', '', '- um', '- dois', '', '1. passo', '', '> citação', '', '```csharp Program.cs', 'var x = 1;', '```'].join('\n'),
    );
    expect(blocks.map((b) => b.style ?? b._type)).toEqual(['h2', 'normal', 'normal', 'normal', 'normal', 'blockquote', 'code']);
    expect(blocks[1].children[0].text).toBe('Primeira linha segunda linha.');
    expect(blocks[2]).toMatchObject({ listItem: 'bullet' });
    expect(blocks[4]).toMatchObject({ listItem: 'number' });
    expect(blocks[6]).toMatchObject({ language: 'csharp', filename: 'Program.cs', code: 'var x = 1;' });
  });

  it('marca negrito, itálico, código e links em linha', () => {
    const defs = [];
    let n = 0;
    const spans = parseInline('Use **negrito**, *itálico*, `code` e [site](https://a.com).', { next: () => `k${n++}` }, defs);
    const byText = Object.fromEntries(spans.map((s) => [s.text, s.marks]));
    expect(byText['negrito']).toEqual(['strong']);
    expect(byText['itálico']).toEqual(['em']);
    expect(byText['code']).toEqual(['code']);
    expect(defs).toHaveLength(1);
    expect(defs[0]).toMatchObject({ _type: 'link', href: 'https://a.com' });
    expect(byText['site']).toEqual([defs[0]._key]);
  });

  it('recusa o que o blog não suporta', () => {
    expect(() => markdownToBlocks('# Título')).toThrow(/H1/);
    expect(() => markdownToBlocks('![x](a.png)')).toThrow(/Studio/);
    expect(() => markdownToBlocks('```\ncodigo\n```')).toThrow(/linguagem/);
    expect(() => markdownToBlocks('```csharp\nsem fim')).toThrow(/fechamento/);
    expect(() => markdownToBlocks('---')).toThrow(/horizontal/);
    expect(() => markdownToBlocks('| a | b |\n|---|---|')).toThrow(/Tabelas/);
  });

  it('gera o rascunho com categoria, autor, tags, data e sem imagem de capa', () => {
    const result = make('## Introdução\n\nTexto.\n');
    expect(result.errors).toEqual([]);
    const docs = result.ndjson.trim().split('\n').map((l) => JSON.parse(l));
    expect(docs.map((d) => d._type)).toEqual(['tag', 'tag', 'post']);
    expect(docs[0]).toMatchObject({ _id: 'tag-docker', name: 'Docker' });
    const post = docs[2];
    expect(post._id).toBe('drafts.post-docker-na-pratica');
    expect(post.category._ref).toBe(CATEGORIES.Ferramentas);
    expect(post.tags.map((t) => t._ref)).toEqual(['tag-docker', 'tag-angular']);
    expect(post.publishedAt).toBe('2026-12-02T10:00:00.000Z');
    expect(post).not.toHaveProperty('coverImage');
    const keys = post.content.map((b) => b._key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('valida limites, categoria, hierarquia de títulos e marcadores pendentes', () => {
    const bad = (front, body = '## A\n\nTexto.') => make(body, front).errors.join(' | ');
    expect(bad(FRONT.replace('Ferramentas', 'Culinária'))).toMatch(/Carreira, Desenvolvimento, Design, Ferramentas/);
    expect(bad(FRONT.replace('Como montar uma imagem enxuta.', 'x'.repeat(301)))).toMatch(/summary tem 301/);
    expect(bad(FRONT.replace('Do Dockerfile ao Compose com cache de camadas.', 'x'.repeat(161)))).toMatch(/metaDescription/);
    expect(bad(FRONT, '## A\n\n#### B\n\ntexto')).toMatch(/Salto de título/);
    expect(bad(FRONT, '### Começa no H3\n\ntexto')).toMatch(/Salto de título/);
    expect(bad(FRONT, '## A\n\nTODO escrever')).toMatch(/marcadores pendentes/);
    expect(bad(FRONT.replace('tags: [Docker, Angular]\n', ''))).toMatch(/tag/);
    expect(bad(FRONT, '')).toMatch(/vazio/);
  });

  it('validatePost aceita um artigo correto', () => {
    const { meta, body } = parseFrontMatter(FRONT + '## A\n\ntexto\n');
    expect(validatePost(meta, markdownToBlocks(body))).toEqual([]);
  });
});
