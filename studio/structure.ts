import type { DefaultDocumentNodeResolver } from 'sanity/structure';
import { PostPreview } from './components/PostPreview';

/** Artigos ganham a aba "Prévia" ao lado do formulário de edição. */
export const defaultDocumentNode: DefaultDocumentNodeResolver = (S, { schemaType }) =>
  schemaType === 'post'
    ? S.document().views([S.view.form(), S.view.component(PostPreview).title('Prévia')])
    : S.document().views([S.view.form()]);
