// Converte um artigo escrito em Markdown (content/posts/<slug>.md) em um arquivo NDJSON que o Sanity importa
// como RASCUNHO do tipo "Artigo". Valida as regras do blog antes (título, resumo, categoria, títulos H2/H3, código...).
//
//   node scripts/post-to-ndjson.mjs content/posts/meu-post.md
//   cd studio && npx sanity dataset import ../content/posts/meu-post.ndjson --dataset production --missing
//
// A imagem de capa (obrigatória para publicar) NÃO vai no arquivo: é enviada no Studio.
import { readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';

export const AUTHOR_ID = '9ecaff0b-b009-453b-ba0a-5cac04eb9cc2'; // Leandro Rangel
export const CATEGORIES = Object.freeze({
  Carreira: 'category-carreira',
  Desenvolvimento: 'category-desenvolvimento',
  Design: 'category-design',
  Ferramentas: 'category-ferramentas',
});
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function slugify(text) {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Separa o bloco de metadados (entre linhas "---") do corpo. Formato simples: `chave: valor`; tags: `[A, B]`. */
export function parseFrontMatter(markdown) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(markdown);
  if (!match) throw new Error('O arquivo precisa começar com um bloco de metadados entre linhas "---".');
  const meta = {};
  for (const line of match[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const kv = /^([A-Za-z]+):\s*(.*)$/.exec(line);
    if (!kv) throw new Error(`Linha de metadados inválida: "${line}"`);
    let value = kv[2].trim();
    if (kv[1] === 'tags') {
      meta.tags = value.replace(/^\[|\]$/g, '').split(',').map((t) => t.trim()).filter(Boolean);
      continue;
    }
    if (/^(".*"|'.*')$/.test(value)) value = value.slice(1, -1);
    meta[kv[1]] = value;
  }
  return { meta, body: match[2] };
}

class KeyGen {
  n = 0;
  next() {
    return `k${String(this.n++).padStart(4, '0')}`;
  }
}

/** Texto em linha → spans do Portable Text (negrito, itálico, código e links). */
export function parseInline(text, keys, markDefs, inherited = []) {
  const spans = [];
  const push = (value, marks) => {
    if (value) spans.push({ _type: 'span', _key: keys.next(), text: value, marks });
  };
  let rest = text;
  while (rest) {
    const candidates = [
      ['code', /`([^`]+)`/.exec(rest)],
      ['link', /\[([^\]]+)\]\(([^)\s]+)\)/.exec(rest)],
      ['strong', /\*\*(.+?)\*\*/.exec(rest)],
      ['em', /(?<![*\w])\*(?![\s*])(.+?)(?<![\s*])\*(?!\*)/.exec(rest)],
    ].filter(([, m]) => m);
    if (!candidates.length) {
      push(rest, inherited);
      break;
    }
    const [kind, m] = candidates.sort((a, b) => a[1].index - b[1].index)[0];
    push(rest.slice(0, m.index), inherited);
    if (kind === 'code') push(m[1], [...inherited, 'code']);
    else if (kind === 'link') {
      const key = keys.next();
      markDefs.push({ _key: key, _type: 'link', href: m[2] });
      spans.push(...parseInline(m[1], keys, markDefs, [...inherited, key]));
    } else spans.push(...parseInline(m[1], keys, markDefs, [...inherited, kind]));
    rest = rest.slice(m.index + m[0].length);
  }
  return spans;
}

function textBlock(text, style, keys, listItem) {
  const markDefs = [];
  const children = parseInline(text, keys, markDefs);
  if (!children.length) children.push({ _type: 'span', _key: keys.next(), text: '', marks: [] });
  return { _type: 'block', _key: keys.next(), style, ...(listItem ? { listItem, level: 1 } : {}), markDefs, children };
}

/** Markdown (subconjunto do blog) → blocos do Portable Text. Lança erro para o que o blog não suporta. */
export function markdownToBlocks(body) {
  const keys = new KeyGen();
  const lines = body.replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    const fence = /^```\s*([\w#+-]*)\s*(.*)$/.exec(line);
    if (fence) {
      const code = [];
      i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) code.push(lines[i++]);
      if (i >= lines.length) throw new Error('Bloco de código sem fechamento (```).');
      i++;
      if (!fence[1]) throw new Error('Todo bloco de código precisa informar a linguagem (ex.: ```csharp).');
      blocks.push({
        _type: 'code',
        _key: keys.next(),
        language: fence[1].toLowerCase(),
        code: code.join('\n'),
        ...(fence[2] ? { filename: fence[2].trim() } : {}),
      });
      continue;
    }
    const heading = /^(#{1,6})\s+(.+?)\s*#*$/.exec(line);
    if (heading) {
      const level = heading[1].length;
      if (level === 1) throw new Error(`Não use "# " no corpo (o título já é o H1): "${heading[2]}". Use "##".`);
      if (level > 4) throw new Error(`Títulos vão até H4: "${heading[2]}".`);
      blocks.push(textBlock(heading[2], `h${level}`, keys));
      i++;
      continue;
    }
    if (/^!\[/.test(line)) throw new Error('Imagens no corpo não são importadas: adicione-as no Studio (com texto alternativo).');
    const video = /^::video\[([^\]]*)\]\((https:\/\/[^)\s]+)\)\s*$/.exec(line);
    if (video) {
      blocks.push({ _type: 'video', _key: keys.next(), url: video[2], title: video[1] || 'Vídeo' });
      i++;
      continue;
    }
    if (/^>\s?/.test(line)) {
      const quote = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) quote.push(lines[i++].replace(/^>\s?/, ''));
      blocks.push(textBlock(quote.join(' '), 'blockquote', keys));
      continue;
    }
    const list = /^(?:([-*])|(\d+)\.)\s+(.*)$/.exec(line);
    if (list) {
      const kind = list[1] ? 'bullet' : 'number';
      let item = list[3];
      i++;
      while (i < lines.length && /^\s{2,}\S/.test(lines[i])) item += ' ' + lines[i++].trim();
      blocks.push(textBlock(item, 'normal', keys, kind));
      continue;
    }
    if (/^---+\s*$/.test(line)) throw new Error('Linha horizontal (---) não é suportada no corpo.');
    if (/^\|/.test(line)) throw new Error('Tabelas não são suportadas no blog: use uma lista.');
    const paragraph = [line.trim()];
    i++;
    while (i < lines.length && lines[i].trim() && !/^(```|#{1,6}\s|>\s?|[-*]\s|\d+\.\s|!\[|::video)/.test(lines[i])) {
      paragraph.push(lines[i++].trim());
    }
    blocks.push(textBlock(paragraph.join(' '), 'normal', keys));
  }
  return blocks;
}

/** Regras do blog. Devolve a lista de problemas (vazia = ok). */
export function validatePost(meta, blocks) {
  const errors = [];
  const need = (key) => {
    if (!meta[key]) errors.push(`Metadado obrigatório ausente: ${key}`);
  };
  ['title', 'slug', 'summary', 'category', 'publishedAt', 'metaDescription', 'coverAlt'].forEach(need);
  if (meta.title && meta.title.length > 120) errors.push(`title tem ${meta.title.length} caracteres (máx. 120).`);
  if (meta.slug && (!SLUG_PATTERN.test(meta.slug) || meta.slug.length > 96)) errors.push('slug inválido (minúsculas, números e hífens; até 96).');
  if (meta.summary && meta.summary.length > 300) errors.push(`summary tem ${meta.summary.length} caracteres (máx. 300).`);
  if (meta.metaTitle && meta.metaTitle.length > 60) errors.push(`metaTitle tem ${meta.metaTitle.length} caracteres (máx. 60).`);
  if (meta.metaDescription && meta.metaDescription.length > 160) errors.push(`metaDescription tem ${meta.metaDescription.length} caracteres (máx. 160).`);
  if (meta.category && !CATEGORIES[meta.category]) errors.push(`category "${meta.category}" não existe. Use: ${Object.keys(CATEGORIES).join(', ')}.`);
  if (meta.publishedAt && Number.isNaN(Date.parse(meta.publishedAt))) errors.push('publishedAt não é uma data ISO válida (ex.: 2026-12-01T10:00:00.000Z).');
  if (!meta.tags?.length) errors.push('Informe ao menos uma tag em tags: [..].');
  if (!blocks.length) errors.push('O corpo do artigo está vazio.');

  let last = 1;
  for (const block of blocks) {
    const level = block._type === 'block' ? /^h([2-4])$/.exec(block.style)?.[1] : undefined;
    if (!level) continue;
    if (Number(level) > last + 1) {
      const text = block.children.map((c) => c.text).join('');
      errors.push(`Salto de título (H${last} → H${level}) em "${text}". Use H2 para seções e H3 dentro delas.`);
    }
    last = Number(level);
  }
  const everything = JSON.stringify([meta, blocks]);
  if (/PREENCHER|TODO|FIXME/.test(everything)) errors.push('Há marcadores pendentes (PREENCHER/TODO/FIXME) no texto.');
  return errors;
}

/** Documentos do Sanity: tags (criadas só se ainda não existirem, com --missing) e o artigo como rascunho. */
export function buildDocuments(meta, blocks) {
  const tagDocs = meta.tags.map((name) => ({
    _id: `tag-${slugify(name)}`,
    _type: 'tag',
    name,
    slug: { _type: 'slug', current: slugify(name) },
  }));
  const post = {
    _id: `drafts.post-${meta.slug}`,
    _type: 'post',
    title: meta.title,
    slug: { _type: 'slug', current: meta.slug },
    ...(meta.subtitle ? { subtitle: meta.subtitle } : {}),
    summary: meta.summary,
    content: blocks,
    author: { _type: 'reference', _ref: AUTHOR_ID },
    category: { _type: 'reference', _ref: CATEGORIES[meta.category] },
    tags: tagDocs.map((t, i) => ({ _type: 'reference', _key: `t${i}`, _ref: t._id })),
    publishedAt: new Date(meta.publishedAt).toISOString(),
    featured: false,
    ...(meta.metaTitle ? { metaTitle: meta.metaTitle } : {}),
    metaDescription: meta.metaDescription,
  };
  return [...tagDocs, post];
}

export function toNdjson(documents) {
  return documents.map((doc) => JSON.stringify(doc)).join('\n') + '\n';
}

export function convert(markdown) {
  const { meta, body } = parseFrontMatter(markdown);
  const blocks = markdownToBlocks(body);
  const errors = validatePost(meta, blocks);
  if (errors.length) return { errors, meta };
  return { errors, meta, ndjson: toNdjson(buildDocuments(meta, blocks)) };
}

function main() {
  const input = process.argv[2];
  if (!input) {
    console.error('Uso: node scripts/post-to-ndjson.mjs content/posts/<slug>.md');
    process.exit(2);
  }
  let result;
  try {
    result = convert(readFileSync(input, 'utf8'));
  } catch (error) {
    console.error(`Erro: ${error.message}`);
    process.exit(1);
  }
  if (result.errors.length) {
    console.error('O artigo não passou na validação:');
    result.errors.forEach((e) => console.error(` - ${e}`));
    process.exit(1);
  }
  const out = resolve(dirname(input), basename(input, '.md') + '.ndjson');
  writeFileSync(out, result.ndjson);
  console.log(`Gerado: ${out}`);
  console.log('Importe como rascunho (você executa; usa o seu login do Sanity):');
  console.log(`  cd studio && npx sanity dataset import ../content/posts/${basename(out)} --dataset production --missing`);
}

if (process.argv[1]?.endsWith('post-to-ndjson.mjs')) main();
