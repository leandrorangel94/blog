export interface NavItem {
  readonly label: string;
  readonly path: string;
}

export interface SiteConfig {
  readonly name: string;
  readonly tagline: string;
  readonly nav: readonly NavItem[];
  readonly footerLinks: readonly NavItem[];
}

/** Identidade do site. Altere aqui para renomear o blog. */
export const SITE: SiteConfig = {
  name: 'Blog',
  tagline: 'Ideias, tutoriais e histórias sobre tecnologia.',
  nav: [
    { label: 'Início', path: '/' },
    { label: 'Categorias', path: '/categorias' },
    { label: 'Sobre', path: '/sobre' },
    { label: 'Contato', path: '/contato' },
  ],
  footerLinks: [
    { label: 'Política de privacidade', path: '/privacidade' },
    { label: 'RSS', path: '/rss.xml' },
  ],
};
