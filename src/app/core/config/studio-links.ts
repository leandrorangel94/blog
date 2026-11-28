import { CMS_CONFIG } from '../../../environments/cms.config';

/**
 * Links para o Sanity Studio (onde artigos são criados, editados, pré-visualizados,
 * publicados, agendados e excluídos). A autenticação é do Studio.
 */
export function studioHomeUrl(base: string = CMS_CONFIG.studioUrl): string {
  return `${base}/`;
}

export function studioCreatePostUrl(base: string = CMS_CONFIG.studioUrl): string {
  return `${base}/intent/create/template=post;type=post/`;
}

export function studioEditPostUrl(id: string, base: string = CMS_CONFIG.studioUrl): string {
  return `${base}/intent/edit/id=${encodeURIComponent(id)};type=post/`;
}
