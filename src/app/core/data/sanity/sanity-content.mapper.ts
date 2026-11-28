import { ContentBlock, InlineMark, TextSpan } from '../../models/content.model';

/** Subconjunto do Portable Text do Sanity usado pelo blog (ver studio/schemaTypes/blockContent.ts). */
export interface PtSpan {
  readonly _type: 'span';
  readonly text: string;
  readonly marks?: readonly string[];
}
export interface PtMarkDef {
  readonly _key: string;
  readonly _type: string;
  readonly href?: string;
}
export interface PtBlock {
  readonly _type: 'block';
  readonly style?: string;
  readonly listItem?: 'bullet' | 'number';
  readonly children?: readonly PtSpan[];
  readonly markDefs?: readonly PtMarkDef[];
}
export interface PtImage {
  readonly _type: 'image';
  readonly alt?: string;
  readonly caption?: string;
  readonly url?: string;
  readonly width?: number;
  readonly height?: number;
}
export interface PtCode {
  readonly _type: 'code';
  readonly language?: string;
  readonly code?: string;
}
export interface PtVideo {
  readonly _type: 'video';
  readonly url?: string;
  readonly title?: string;
}
export interface PtDivider {
  readonly _type: 'divider';
}
export type PtNode = PtBlock | PtImage | PtCode | PtVideo | PtDivider | { readonly _type: string };

const DECORATORS: Readonly<Record<string, InlineMark>> = {
  strong: 'bold',
  em: 'italic',
  underline: 'underline',
  'strike-through': 'strike',
  code: 'code',
};

const HEADING_LEVELS: Readonly<Record<string, 2 | 3 | 4>> = { h1: 2, h2: 2, h3: 3, h4: 4, h5: 4, h6: 4 };

const YOUTUBE_PATTERNS = [
  /youtu\.be\/([A-Za-z0-9_-]{11})/,
  /youtube(?:-nocookie)?\.com\/watch\?(?:.*&)?v=([A-Za-z0-9_-]{11})/,
  /youtube(?:-nocookie)?\.com\/embed\/([A-Za-z0-9_-]{11})/,
];

export function extractYoutubeId(url: string): string | null {
  for (const pattern of YOUTUBE_PATTERNS) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

function mapSpans(block: PtBlock): TextSpan[] {
  const links = new Map((block.markDefs ?? []).filter((d) => d._type === 'link').map((d) => [d._key, d.href]));
  return (block.children ?? []).map((span) => {
    const marks: InlineMark[] = [];
    let href: string | undefined;
    for (const mark of span.marks ?? []) {
      if (DECORATORS[mark]) marks.push(DECORATORS[mark]);
      else if (links.has(mark)) href = links.get(mark);
    }
    return { text: span.text, ...(marks.length ? { marks } : {}), ...(href ? { href } : {}) };
  });
}

/**
 * Converte Portable Text em blocos do blog. Tipos desconhecidos são ignorados
 * (nunca renderizamos HTML bruto vindo do CMS).
 */
export function portableTextToBlocks(nodes: readonly PtNode[] | null | undefined): ContentBlock[] {
  const blocks: ContentBlock[] = [];

  for (const node of nodes ?? []) {
    switch (node._type) {
      case 'block': {
        const block = node as PtBlock;
        const spans = mapSpans(block);

        if (block.listItem) {
          const ordered = block.listItem === 'number';
          const last = blocks[blocks.length - 1];
          if (last?.type === 'list' && last.ordered === ordered) {
            blocks[blocks.length - 1] = { ...last, items: [...last.items, spans] };
          } else {
            blocks.push({ type: 'list', ordered, items: [spans] });
          }
        } else if (block.style && HEADING_LEVELS[block.style]) {
          blocks.push({ type: 'heading', level: HEADING_LEVELS[block.style], text: spans.map((s) => s.text).join('') });
        } else if (block.style === 'blockquote') {
          blocks.push({ type: 'quote', children: spans });
        } else if (spans.some((s) => s.text.trim())) {
          blocks.push({ type: 'paragraph', children: spans });
        }
        break;
      }
      case 'image': {
        const image = node as PtImage;
        if (image.url) {
          blocks.push({
            type: 'image',
            image: { url: image.url, alt: image.alt ?? '', caption: image.caption, width: image.width, height: image.height },
          });
        }
        break;
      }
      case 'code': {
        const code = node as PtCode;
        blocks.push({ type: 'code', language: code.language ?? 'text', code: code.code ?? '' });
        break;
      }
      case 'video': {
        const video = node as PtVideo;
        const videoId = video.url ? extractYoutubeId(video.url) : null;
        if (videoId) blocks.push({ type: 'video', provider: 'youtube', videoId, title: video.title ?? 'Vídeo' });
        break;
      }
      case 'divider':
        blocks.push({ type: 'divider' });
        break;
    }
  }
  return blocks;
}
