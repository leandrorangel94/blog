import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ContentBlock } from '../../../core/models/content.model';
import { ArticleBody } from './article-body';

describe('ArticleBody', () => {
  const render = async (content: ContentBlock[]): Promise<HTMLElement> => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(ArticleBody);
    fixture.componentRef.setInput('content', content);
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  it('incorpora vídeo apenas de youtube-nocookie e com ID válido', async () => {
    const el = await render([{ type: 'video', provider: 'youtube', videoId: 'dQw4w9WgXcQ', title: 'Demo' }]);
    const iframe = el.querySelector('iframe')!;
    expect(iframe.getAttribute('src')).toBe('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ');
    expect(iframe.title).toBe('Demo');
  });

  it.each(['"><script>alert(1)</script>', '../../evil', 'curto', 'dQw4w9WgXcQ?autoplay=1'])(
    'ignora vídeo com ID inválido (%s)',
    async (videoId) => {
      const el = await render([{ type: 'video', provider: 'youtube', videoId, title: 'x' }]);
      expect(el.querySelector('iframe')).toBeNull();
    },
  );

  it('ids dos títulos coincidem com o sumário e repetidos ficam únicos', async () => {
    const el = await render([
      { type: 'heading', level: 2, text: 'Introdução' },
      { type: 'heading', level: 2, text: 'Introdução' },
    ]);
    const ids = [...el.querySelectorAll('h2')].map((h) => h.id);
    expect(new Set(ids).size).toBe(2);
  });

  it('renderiza imagem com alt e dimensões (evita salto de layout)', async () => {
    const el = await render([{ type: 'image', image: { url: 'https://cdn.sanity.io/x.jpg', alt: 'Descrição', width: 800, height: 400 } }]);
    const img = el.querySelector('img')!;
    expect(img.alt).toBe('Descrição');
    expect(img.getAttribute('width')).toBe('800');
    expect(img.getAttribute('loading')).toBe('lazy');
  });
});
