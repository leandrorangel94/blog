import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Observable, of } from 'rxjs';
import { PageRepository } from '../../core/data/page.repository';
import { SitePage } from '../../core/models/page.model';
import { Page } from './page';

const SOBRE: SitePage = {
  id: 'p1',
  title: 'Sobre',
  slug: 'sobre',
  description: 'Quem escreve este blog.',
  updatedAt: '2026-11-01T10:00:00Z',
  content: [
    { type: 'heading', level: 2, text: 'Quem escreve' },
    { type: 'paragraph', children: [{ text: 'Texto <b>da página</b>' }] },
  ],
};

class FakePages extends PageRepository {
  getBySlug(slug: string): Observable<SitePage | null> {
    return of(slug === 'sobre' ? SOBRE : null);
  }
}

describe('Page (páginas institucionais)', () => {
  const render = async (slug: string) => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: PageRepository, useClass: FakePages }] });
    const fixture = TestBed.createComponent(Page);
    fixture.componentRef.setInput('slug', slug);
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  };

  it('mostra título, data de atualização e conteúdo, sem interpretar HTML', async () => {
    const el = (await render('sobre')).nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent).toBe('Sobre');
    expect(el.querySelector('time')).not.toBeNull();
    expect(el.querySelector('h2')?.textContent).toContain('Quem escreve');
    expect(el.querySelector('b')).toBeNull();
    expect(el.textContent).toContain('Texto <b>da página</b>');
  });

  it('define título, descrição e canonical da página', async () => {
    await render('sobre');
    const doc = TestBed.inject(DOCUMENT);
    expect(doc.title).toContain('Sobre');
    expect(doc.querySelector('meta[name="description"]')?.getAttribute('content')).toBe('Quem escreve este blog.');
    expect(doc.querySelector('link[rel="canonical"]')?.getAttribute('href')).toMatch(/\/sobre$/);
  });

  it('página inexistente (ou ainda rascunho) mostra "não encontrada" e marca noindex', async () => {
    const fixture = await render('contato');
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent).toContain('Página não encontrada');
    expect(el.querySelector('time')).toBeNull();
    expect(TestBed.inject(DOCUMENT).querySelector('meta[name="robots"]')?.getAttribute('content')).toContain('noindex');
  });
});
