import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { Header } from './header';

describe('Header', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideNoopAnimations()] }),
  );

  const setup = () => {
    const fixture = TestBed.createComponent(Header);
    fixture.detectChanges();
    return fixture;
  };

  it('exibe os itens de navegação', () => {
    const links = setup().nativeElement.querySelectorAll('.header__nav a');
    expect(links.length).toBe(4);
  });

  it('abre e fecha o menu mobile com aria-expanded', () => {
    const fixture = setup();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('.header__menu-button');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    button.click();
    fixture.detectChanges();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(fixture.nativeElement.querySelector('#menu-mobile')).toBeTruthy();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(button.getAttribute('aria-expanded')).toBe('false');
  });

  it('navega para /busca com o termo pesquisado', () => {
    const fixture = setup();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const input: HTMLInputElement = fixture.nativeElement.querySelector('.header__search input');
    input.value = 'angular';
    input.dispatchEvent(new Event('input'));
    fixture.nativeElement.querySelector('.header__search form').dispatchEvent(new Event('submit'));
    expect(navigate).toHaveBeenCalledWith(['/busca'], { queryParams: { q: 'angular' } });
  });
});
