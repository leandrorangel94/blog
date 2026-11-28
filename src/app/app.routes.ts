import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Início',
    loadComponent: () => import('./features/home/home').then((m) => m.Home),
  },
  {
    path: 'artigos',
    title: 'Artigos',
    loadComponent: () => import('./features/feed/feed').then((m) => m.Feed),
  },
  {
    // Mesma tela do feed; usada pelo campo de pesquisa do cabeçalho (?q=).
    path: 'busca',
    title: 'Busca',
    loadComponent: () => import('./features/feed/feed').then((m) => m.Feed),
  },
  {
    path: 'artigo/:slug',
    loadComponent: () => import('./features/article/article').then((m) => m.Article),
  },
  {
    path: 'categorias',
    title: 'Categorias',
    loadComponent: () => import('./features/categories/categories').then((m) => m.Categories),
  },
  { path: 'categorias/:slug', redirectTo: ({ params }) => `/artigos?categoria=${encodeURIComponent(params['slug'])}` },
  {
    path: 'tags',
    title: 'Tags',
    loadComponent: () => import('./features/tags/tags').then((m) => m.Tags),
  },
  { path: 'tags/:slug', redirectTo: ({ params }) => `/artigos?tag=${encodeURIComponent(params['slug'])}` },
  {
    // Painel do editor (dados públicos; edição e login ficam no Sanity Studio).
    path: 'admin',
    title: 'Painel do editor',
    loadComponent: () => import('./features/admin/dashboard/dashboard').then((m) => m.Dashboard),
  },
  // Páginas institucionais: o conteúdo vem do documento "Página" do CMS (slug = data.slug).
  {
    path: 'sobre',
    title: 'Sobre',
    data: { slug: 'sobre' },
    loadComponent: () => import('./features/page/page').then((m) => m.Page),
  },
  {
    path: 'contato',
    title: 'Contato',
    data: { slug: 'contato' },
    loadComponent: () => import('./features/page/page').then((m) => m.Page),
  },
  {
    path: 'privacidade',
    title: 'Política de privacidade',
    data: { slug: 'privacidade' },
    loadComponent: () => import('./features/page/page').then((m) => m.Page),
  },
  {
    path: '**',
    title: 'Página não encontrada',
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
  },
];
