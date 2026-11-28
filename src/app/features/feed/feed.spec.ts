import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PostRepository } from '../../core/data/post.repository';
import { MockPostRepository } from '../../core/data/mock/mock-post.repository';
import { Feed } from './feed';

describe('Feed', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: PostRepository, useClass: MockPostRepository }],
    }),
  );

  const render = async (inputs: Record<string, string> = {}) => {
    const fixture = TestBed.createComponent(Feed);
    for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  it('lista artigos paginados e mostra a paginação', async () => {
    const el = await render();
    expect(el.querySelectorAll('app-post-card').length).toBe(6);
    expect(el.querySelector('app-pagination nav')).toBeTruthy();
  });

  it('aplica o filtro de categoria vindo da URL', async () => {
    const el = await render({ categoria: 'design' });
    expect(el.querySelector('h1')?.textContent).toContain('Design');
    expect(el.querySelectorAll('app-post-card').length).toBe(2);
  });

  it('mostra mensagem quando a busca não encontra nada', async () => {
    const el = await render({ q: 'xyzinexistente' });
    expect(el.querySelector('.feed__empty')?.textContent).toContain('Nenhum artigo');
  });
});
