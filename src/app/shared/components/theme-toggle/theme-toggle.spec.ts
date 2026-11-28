import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { ThemeService } from '../../../core/services/theme.service';
import { ThemeToggle } from './theme-toggle';

describe('ThemeToggle', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideNoopAnimations()] });
  });

  it('mostra o ícone do modo atual e rótulo acessível', () => {
    const service = TestBed.inject(ThemeService);
    service.setMode('dark');
    const fixture = TestBed.createComponent(ThemeToggle);
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    expect(button.getAttribute('aria-label')).toBe('Alterar tema');
    expect(button.textContent).toContain('dark_mode');
  });
});
