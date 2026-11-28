import { Observable } from 'rxjs';
import { Category, Post, Tag } from '../models/post.model';

export type PostSort = 'recent' | 'oldest' | 'popular';

export interface PostQuery {
  readonly category?: string;
  readonly tag?: string;
  readonly search?: string;
  readonly sort?: PostSort;
  readonly page?: number;
  readonly pageSize?: number;
}

export interface Page<T> {
  readonly items: readonly T[];
  readonly total: number;
  readonly page: number;
  readonly pageCount: number;
}

export interface AdjacentPosts {
  readonly previous: Post | null;
  readonly next: Post | null;
}

/**
 * Contrato de acesso a conteúdo. A Etapa 4 usa MockPostRepository;
 * a Etapa 5 troca a implementação pelo CMS (Sanity) sem alterar as telas.
 * Só retorna artigos publicados.
 */
export abstract class PostRepository {
  /** Se há contador de visualizações (ordenar/mostrar "mais lidos"). Etapa 7 habilita no CMS. */
  abstract readonly hasViewCounts: boolean;
  abstract list(query: PostQuery): Observable<Page<Post>>;
  abstract getBySlug(slug: string): Observable<Post | null>;
  abstract featured(): Observable<Post | null>;
  abstract popular(limit: number): Observable<readonly Post[]>;
  abstract related(post: Post, limit: number): Observable<readonly Post[]>;
  abstract adjacent(post: Post): Observable<AdjacentPosts>;
  abstract categories(): Observable<readonly Category[]>;
  abstract tags(): Observable<readonly Tag[]>;
  abstract slugs(): Observable<readonly string[]>;
}
