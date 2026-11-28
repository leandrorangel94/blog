import { TestBed } from '@angular/core/testing';
import { CodeBlock } from './code-block';

const text = (el: HTMLElement): string => (el.querySelector('pre')!.textContent ?? '').replace(/\n$/, '');

describe('CodeBlock', () => {
  const render = async (code: string, language: string): Promise<HTMLElement> => {
    const fixture = TestBed.createComponent(CodeBlock);
    fixture.componentRef.setInput('code', code);
    fixture.componentRef.setInput('language', language);
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  it('preserva o texto original do código', async () => {
    const code = 'const a = 1;\nconsole.log(a);';
    const el = await render(code, 'ts');
    expect(text(el)).toBe(code);
  });

  it('HTML dentro do código é exibido como texto, nunca interpretado', async () => {
    const code = '<img src=x onerror=alert(1)><script>alert(1)</script>';
    const el = await render(code, 'html');
    expect(el.querySelector('img')).toBeNull();
    expect(el.querySelector('script')).toBeNull();
    expect(text(el)).toBe(code);
  });

  it('linguagem desconhecida mostra o código sem cores', async () => {
    const el = await render('foo bar', 'brainfuck');
    expect(text(el)).toBe('foo bar');
  });
});
