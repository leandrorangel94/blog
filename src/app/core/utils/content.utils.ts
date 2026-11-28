import { ContentBlock, TextSpan, TocItem } from '../models/content.model';

/** Normaliza texto para comparação: minúsculas e sem acentos. */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

export function slugify(text: string): string {
  return normalize(text)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function spansToText(spans: readonly TextSpan[]): string {
  return spans.map((s) => s.text).join('');
}

export function blockToText(block: ContentBlock): string {
  switch (block.type) {
    case 'heading':
      return block.text;
    case 'paragraph':
    case 'quote':
      return spansToText(block.children);
    case 'list':
      return block.items.map(spansToText).join(' ');
    case 'code':
      return block.code;
    case 'image':
      return block.image.caption ?? '';
    default:
      return '';
  }
}

export function contentToText(content: readonly ContentBlock[]): string {
  return content.map(blockToText).join(' ');
}

const WORDS_PER_MINUTE = 200;

export function estimateReadingTime(content: readonly ContentBlock[]): number {
  const words = contentToText(content).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

/** Gera o sumário (ids únicos e estáveis) a partir dos títulos do artigo. */
export function buildToc(content: readonly ContentBlock[]): TocItem[] {
  const used = new Map<string, number>();
  const items: TocItem[] = [];
  for (const block of content) {
    if (block.type !== 'heading') continue;
    const base = slugify(block.text) || 'secao';
    const count = used.get(base) ?? 0;
    used.set(base, count + 1);
    items.push({ id: count ? `${base}-${count + 1}` : base, text: block.text, level: block.level });
  }
  return items;
}

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;

export function isValidYoutubeId(id: string): boolean {
  return YOUTUBE_ID.test(id);
}

/**
 * Aceita apenas links http(s), mailto ou caminhos internos. Caminhos que começam com "//" ou "/" + barra
 * invertida são tratados pelos navegadores como outro domínio e por isso são recusados.
 */
export function isSafeHref(href: string): boolean {
  return /^(https?:\/\/|mailto:|\/(?![/\\]))/i.test(href);
}

export function isExternalHref(href: string): boolean {
  return /^https?:\/\//i.test(href);
}
