/** Estados visíveis ao painel via API pública. Rascunhos existem só no Studio. */
export type AdminPostStatus = 'published' | 'scheduled';

export interface AdminPostSummary {
  readonly id: string;
  readonly title: string;
  readonly slug: string;
  readonly status: AdminPostStatus;
  readonly publishedAt: string;
  readonly updatedAt: string;
  readonly categoryName: string;
  readonly views: number;
}

/** Publicado quando a data de publicação já passou; caso contrário, agendado. */
export function resolveStatus(publishedAt: string, now: number = Date.now()): AdminPostStatus {
  return Date.parse(publishedAt) > now ? 'scheduled' : 'published';
}
