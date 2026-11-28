import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TextSpan } from '../../../core/models/content.model';
import { RichText } from './rich-text';

describe('RichText (segurança de links)', () => {
  const render = async (spans: TextSpan[]): Promise<HTMLElement> => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(RichText);
    fixture.componentRef.setInput('spans', spans);
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  it('links externos abrem em nova aba com noopener noreferrer', async () => {
    const el = await render([{ text: 'Angular', href: 'https://angular.dev' }]);
    const a = el.querySelector('a')!;
    expect(a.getAttribute('href')).toBe('https://angular.dev');
    expect(a.target).toBe('_blank');
    expect(a.rel).toBe('noopener noreferrer');
  });

  it.each(['javascript:alert(1)', 'data:text/html,x', '//evil.com', '/\\evil.com', 'vbscript:x'])(
    'não cria link para %s (mostra só o texto)',
    async (href) => {
      const el = await render([{ text: 'clique', href }]);
      expect(el.querySelector('a')).toBeNull();
      expect(el.textContent).toContain('clique');
    },
  );

  it('texto com HTML aparece como texto, sem criar elementos', async () => {
    const el = await render([{ text: '<img src=x onerror=alert(1)><script>alert(1)</script>' }]);
    expect(el.querySelector('img')).toBeNull();
    expect(el.querySelector('script')).toBeNull();
    expect(el.textContent).toContain('<img src=x onerror=alert(1)>');
  });
});
