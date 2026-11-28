import { ContentBlock } from './content.model';

/** Página institucional (Sobre, Contato, Privacidade...), editada no CMS como um documento "Página". */
export interface SitePage {
  readonly id: string;
  readonly title: string;
  readonly slug: string;
  readonly content: readonly ContentBlock[];
  /** Descrição para buscadores e redes sociais (vazio = usa o slogan do site). */
  readonly description: string;
  readonly updatedAt: string;
}
