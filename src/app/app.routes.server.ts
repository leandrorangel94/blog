import { inject } from '@angular/core';
import { RenderMode, ServerRoute } from '@angular/ssr';
import { firstValueFrom } from 'rxjs';
import { PostRepository } from './core/data/post.repository';

export const serverRoutes: ServerRoute[] = [
  {
    // Cada artigo é gerado como HTML estático no build (grátis e rápido na CDN).
    path: 'artigo/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => {
      const slugs = await firstValueFrom(inject(PostRepository).slugs());
      return slugs.map((slug) => ({ slug }));
    },
  },
  // Painel: renderizado só no navegador (não vai para o HTML estático nem para buscadores).
  { path: 'admin', renderMode: RenderMode.Client },
  // Redirecionamentos de URL amigável: resolvidos no cliente.
  { path: 'categorias/:slug', renderMode: RenderMode.Client },
  { path: 'tags/:slug', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Prerender },
];
