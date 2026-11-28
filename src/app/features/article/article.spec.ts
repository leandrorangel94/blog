import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PostRepository } from '../../core/data/post.repository';
import { MockPostRepository } from '../../core/data/mock/mock-post.repository';
import { MOCK_POSTS } from '../../core/data/mock/mock-data';
import { ViewCounter } from '../../core/data/views/view-counter';
import { of } from 'rxjs';
import { Article } from './article';

describe('Article', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: PostRepository, useClass: MockPostRepository }],
    }),
  );

  const render = async (slug: string) => {
    const fixture = TestBed.createComponent(Article);
    fixture.componentRef.setInput('slug', slug);
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  it('exibe título, metadados, sumário e conteúdo do artigo', async () => {
    const post = MOCK_POSTS[0];
    const el = await render(post.slug);
    expect(el.querySelector('h1')?.textContent).toContain(post.title);
    expect(el.querySelector('.meta')?.textContent).toContain('min de leitura');
    expect(el.querySelector('.meta')?.textContent).toContain('visualizações');
    expect(el.querySelectorAll('.toc__link').length).toBeGreaterThan(0);
    expect(el.querySelector('.article__cover img')?.getAttribute('alt')).toBeTruthy();
    expect(el.querySelector('.body h2')?.id).toBeTruthy();
  });

  it('mostra a página 404 quando o slug não existe', async () => {
    const el = await render('nao-existe');
    expect(el.querySelector('.not-found')).toBeTruthy();
  });

  it('links externos usam noopener e noreferrer', async () => {
    const el = await render(MOCK_POSTS[0].slug);
    const external = el.querySelector<HTMLAnchorElement>('a[href^="https://angular.dev"]');
    expect(external?.rel).toBe('noopener noreferrer');
  });

  it('mostra compartilhamento e publica SEO (JSON-LD e canonical) do artigo', async () => {
    const post = MOCK_POSTS[0];
    const el = await render(post.slug);
    expect(el.querySelector('app-share-buttons')).toBeTruthy();
    const ld = JSON.parse(document.head.querySelector('#seo-json-ld')?.textContent ?? '{}');
    expect(ld['@type']).toBe('BlogPosting');
    expect(ld.headline).toBe(post.title);
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toContain(post.slug);
  });

  it('atualiza as visualizações com o total devolvido pelo contador', async () => {
    TestBed.resetTestingModule();
    const hit = vi.fn(() => of(9876));
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: PostRepository, useClass: MockPostRepository },
        { provide: ViewCounter, useValue: { enabled: true, hit, counts: () => of({}), top: () => of([]) } },
      ],
    });
    const el = await render(MOCK_POSTS[0].slug);
    expect(hit).toHaveBeenCalledTimes(1);
    expect(hit).toHaveBeenCalledWith(MOCK_POSTS[0].slug);
    expect(el.querySelector('.meta')?.textContent).toMatch(/9[.,]876/);
  });
});
