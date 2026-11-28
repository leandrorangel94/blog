import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Footer } from './footer';

describe('Footer', () => {
  const render = async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Footer);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  };

  it('o RSS é um link comum para o arquivo, não uma rota do Angular', async () => {
    const el = await render();
    const rss = [...el.querySelectorAll<HTMLAnchorElement>('.footer__link')].find((a) => a.textContent?.trim() === 'RSS');
    expect(rss?.getAttribute('href')).toBe('/rss.xml');
  });

  it('as páginas do site continuam sendo rotas internas', async () => {
    const el = await render();
    const hrefs = [...el.querySelectorAll('.footer__link')].map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual(expect.arrayContaining(['/categorias', '/sobre', '/contato', '/privacidade']));
  });
});
