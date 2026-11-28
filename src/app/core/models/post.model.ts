import { ContentBlock, ImageAsset } from './content.model';

export interface Author {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly bio: string;
}

export interface Category {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly description: string;
  /** Quantidade de artigos publicados (preenchido pelo repositório). */
  readonly postCount?: number;
}

export interface Tag {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly postCount?: number;
}

export type PostStatus = 'draft' | 'published' | 'scheduled';

export interface Post {
  readonly id: string;
  readonly title: string;
  readonly slug: string;
  readonly subtitle?: string;
  readonly summary: string;
  readonly content: readonly ContentBlock[];
  readonly coverImage: ImageAsset;
  readonly gallery?: readonly ImageAsset[];
  readonly author: Author;
  readonly category: Category;
  readonly tags: readonly Tag[];
  readonly status: PostStatus;
  readonly featured: boolean;
  readonly createdAt: string;
  readonly publishedAt: string;
  readonly updatedAt: string;
  readonly views: number;
  readonly readingTimeMinutes: number;
  readonly metaTitle?: string;
  readonly metaDescription?: string;
  readonly canonicalUrl?: string;
}
