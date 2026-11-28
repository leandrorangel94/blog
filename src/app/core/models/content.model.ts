/**
 * Conteúdo estruturado (JSON), no estilo Portable Text: nunca HTML bruto.
 * O frontend renderiza cada bloco com componentes Angular (sem innerHTML).
 */
export type InlineMark = 'bold' | 'italic' | 'underline' | 'strike' | 'code';

export interface TextSpan {
  readonly text: string;
  readonly marks?: readonly InlineMark[];
  /** Apenas http(s), mailto ou caminhos internos começando com "/". */
  readonly href?: string;
}

export interface ImageAsset {
  readonly url: string;
  readonly alt: string;
  readonly caption?: string;
  readonly width?: number;
  readonly height?: number;
}

export interface HeadingBlock {
  readonly type: 'heading';
  readonly level: 2 | 3 | 4;
  readonly text: string;
}
export interface ParagraphBlock {
  readonly type: 'paragraph';
  readonly children: readonly TextSpan[];
}
export interface ListBlock {
  readonly type: 'list';
  readonly ordered: boolean;
  readonly items: readonly (readonly TextSpan[])[];
}
export interface QuoteBlock {
  readonly type: 'quote';
  readonly children: readonly TextSpan[];
  readonly cite?: string;
}
export interface ImageBlock {
  readonly type: 'image';
  readonly image: ImageAsset;
}
export interface CodeBlock {
  readonly type: 'code';
  readonly language: string;
  readonly code: string;
}
export interface DividerBlock {
  readonly type: 'divider';
}
export interface VideoBlock {
  readonly type: 'video';
  readonly provider: 'youtube';
  /** ID do vídeo (validado por regex antes de montar a URL de incorporação). */
  readonly videoId: string;
  readonly title: string;
}

export type ContentBlock =
  | HeadingBlock
  | ParagraphBlock
  | ListBlock
  | QuoteBlock
  | ImageBlock
  | CodeBlock
  | DividerBlock
  | VideoBlock;

export interface TocItem {
  readonly id: string;
  readonly text: string;
  readonly level: 2 | 3 | 4;
}
