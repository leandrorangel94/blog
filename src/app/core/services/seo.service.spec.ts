import { TestBed } from '@angular/core/testing';
import { Router, TitleStrategy, provideRouter } from '@angular/router';
import { SeoTitleStrategy } from './seo-title.strategy';
import { SeoService } from './seo.service';

const content = (selector: string) => document.head.querySelector(selector)?.getAttribute('content');

describe('SeoService', () => {
  let seo: SeoService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: '', pathMatch: 'full', title: 'Início', children: [] },
          { path: 'busca', title: 'Busca', children: [] },
          { path: 'categorias', title: 'Categorias', children: [] },
        ]),
        { provide: TitleStrategy, useClass: SeoTitleStrategy },
      ],
    });
    seo = TestBed.inject(SeoService);
  });

  afterEach(() => {
    document.head.querySelectorAll('meta[name], meta[property], link[rel="canonical"], #seo-json-ld').forEach((n) => n.remove());
  });

  it('define title, description, canonical e Open Graph/Twitter', () => {
    seo.set({ title: 'Meu artigo', description: 'Resumo', path: '/artigo/meu', image: 'https://cdn.exemplo.com/a.jpg', type: 'article' });
    expect(document.title).toBe('Meu artigo | Blog');
    expect(content('meta[name="description"]')).toBe('Resumo');
    expect(content('meta[property="og:type"]')).toBe('article');
    expect(content('meta[property="og:title"]')).toBe('Meu artigo');
    expect(content('meta[property="og:image"]')).toBe('https://cdn.exemplo.com/a.jpg');
    expect(content('meta[name="twitter:card"]')).toBe('summary_large_image');
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toMatch(/\/artigo\/meu$/);
  });

  it('usa card "summary" sem imagem e remove og:image', () => {
    seo.set({ title: 'A', description: 'd', path: '/a', image: 'https://x.com/i.jpg' });
    seo.set({ title: 'B', description: 'd', path: '/b' });
    expect(content('meta[name="twitter:card"]')).toBe('summary');
    expect(document.head.querySelector('meta[property="og:image"]')).toBeNull();
  });

  it('não duplica tags ao atualizar e troca o JSON-LD', () => {
    seo.set({ title: 'A', description: 'um', path: '/a', jsonLd: { '@type': 'A' } });
    seo.set({ title: 'B', description: 'dois', path: '/b', jsonLd: { '@type': 'B' } });
    expect(document.head.querySelectorAll('meta[name="description"]').length).toBe(1);
    expect(document.head.querySelectorAll('link[rel="canonical"]').length).toBe(1);
    const scripts = document.head.querySelectorAll('#seo-json-ld');
    expect(scripts.length).toBe(1);
    expect(JSON.parse(scripts[0].textContent ?? '{}')).toEqual({ '@type': 'B' });
  });

  it('publica metadados de artigo e remove ao sair dele', () => {
    seo.set({
      title: 'A',
      description: 'd',
      path: '/a',
      type: 'article',
      article: { publishedTime: '2026-10-01', modifiedTime: '2026-10-02', author: 'Ana', section: 'Dev', tags: ['x', 'y'] },
    });
    expect(content('meta[property="article:author"]')).toBe('Ana');
    expect(document.head.querySelectorAll('meta[property="article:tag"]').length).toBe(2);
    seo.set({ title: 'B', description: 'd', path: '/b' });
    expect(document.head.querySelector('meta[property="article:author"]')).toBeNull();
    expect(document.head.querySelectorAll('meta[property="article:tag"]').length).toBe(0);
  });

  it('marca noindex e o remove quando a página volta a ser indexável', () => {
    seo.set({ title: 'Busca', description: 'd', path: '/busca', noindex: true });
    expect(content('meta[name="robots"]')).toContain('noindex');
    seo.set({ title: 'Início', description: 'd', path: '/' });
    expect(document.head.querySelector('meta[name="robots"]')).toBeNull();
    seo.markNoIndex();
    expect(content('meta[name="robots"]')).toContain('noindex');
  });

  it('a cada navegação aplica o padrão da rota (início com WebSite; /busca com noindex)', async () => {
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/');
    expect(document.title).toBe('Blog — Ideias, tutoriais e histórias sobre tecnologia.');
    expect(document.head.querySelector('#seo-json-ld')?.textContent).toContain('WebSite');
    await router.navigateByUrl('/categorias');
    expect(document.title).toBe('Categorias | Blog');
    expect(document.head.querySelector('#seo-json-ld')).toBeNull();
    await router.navigateByUrl('/busca?q=abc');
    expect(content('meta[name="robots"]')).toContain('noindex');
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')?.endsWith('/busca')).toBe(true);
  });
});
