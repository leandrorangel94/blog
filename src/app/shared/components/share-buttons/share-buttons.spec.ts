import { TestBed } from '@angular/core/testing';
import { buildShareLinks } from '../../../core/utils/share.utils';
import { ShareButtons } from './share-buttons';

describe('buildShareLinks', () => {
  it('codifica título e URL para evitar injeção de parâmetros', () => {
    const links = buildShareLinks('https://a.com/x?y=1&z=2', 'Olá & "mundo"');
    const x = links.find((l) => l.id === 'x')!;
    expect(x.href).toBe('https://twitter.com/intent/tweet?text=Ol%C3%A1%20%26%20%22mundo%22&url=https%3A%2F%2Fa.com%2Fx%3Fy%3D1%26z%3D2');
    expect(links.every((l) => l.href.startsWith('https://'))).toBe(true);
    expect(links.map((l) => l.id)).toEqual(['x', 'linkedin', 'facebook', 'whatsapp']);
  });
});

describe('ShareButtons', () => {
  const render = async () => {
    const fixture = TestBed.createComponent(ShareButtons);
    fixture.componentRef.setInput('url', 'https://exemplo.com/artigo/x');
    fixture.componentRef.setInput('title', 'Título');
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  };

  afterEach(() => vi.restoreAllMocks());

  it('mostra links externos seguros e o botão de copiar', async () => {
    const el = (await render()).nativeElement as HTMLElement;
    const anchors = el.querySelectorAll<HTMLAnchorElement>('a.share__button');
    expect(anchors.length).toBe(4);
    anchors.forEach((a) => {
      expect(a.target).toBe('_blank');
      expect(a.rel).toBe('noopener noreferrer');
    });
    expect(el.textContent).toContain('Copiar link');
  });

  it('copia o link e avisa por região viva', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    const fixture = await render();
    const el = fixture.nativeElement as HTMLElement;
    const button = Array.from(el.querySelectorAll('button')).find((b) => b.textContent?.includes('Copiar link'))!;
    button.click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(writeText).toHaveBeenCalledWith('https://exemplo.com/artigo/x');
    expect(el.querySelector('[role="status"]')?.textContent).toContain('Link copiado');
  });

  it('sem a API de área de transferência, copia pelo método alternativo', async () => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true });
    const execCommand = vi.fn().mockReturnValue(true);
    document.execCommand = execCommand;
    const fixture = await render();
    const el = fixture.nativeElement as HTMLElement;
    Array.from(el.querySelectorAll('button')).find((b) => b.textContent?.includes('Copiar link'))!.click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(execCommand).toHaveBeenCalledWith('copy');
    expect(document.querySelector('textarea')).toBeNull();
    expect(el.querySelector('[role="status"]')?.textContent).toContain('Link copiado');
  });

  it('informa quando a cópia falha', async () => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: vi.fn().mockRejectedValue(new Error('negado')) }, configurable: true });
    document.execCommand = vi.fn().mockReturnValue(false);
    const fixture = await render();
    const el = fixture.nativeElement as HTMLElement;
    Array.from(el.querySelectorAll('button')).find((b) => b.textContent?.includes('Copiar link'))!.click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('[role="status"]')?.textContent).toContain('Não foi possível copiar');
  });
});
