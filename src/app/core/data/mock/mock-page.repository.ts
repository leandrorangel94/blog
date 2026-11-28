import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { SitePage } from '../../models/page.model';
import { PageRepository } from '../page.repository';

const exemplo = (slug: string, title: string, text: string): SitePage => ({
  id: `mock-page-${slug}`,
  title,
  slug,
  description: '',
  updatedAt: '2026-11-01T10:00:00Z',
  content: [
    { type: 'paragraph', children: [{ text }] },
    { type: 'paragraph', children: [{ text: 'Esta é uma página de EXEMPLO do modo demonstração. Com o CMS configurado, o conteúdo vem do Sanity Studio.' }] },
  ],
});

/** Páginas de EXEMPLO (modo demonstração, sem CMS). */
@Injectable()
export class MockPageRepository extends PageRepository {
  private readonly pages: readonly SitePage[] = [
    exemplo('sobre', 'Sobre', 'Texto de exemplo sobre o blog e quem escreve nele.'),
    exemplo('contato', 'Contato', 'Texto de exemplo com formas de entrar em contato.'),
    exemplo('privacidade', 'Política de privacidade', 'Texto de exemplo sobre privacidade e dados.'),
  ];

  getBySlug(slug: string): Observable<SitePage | null> {
    return of(this.pages.find((page) => page.slug === slug) ?? null);
  }
}
