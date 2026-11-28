import { TestBed } from '@angular/core/testing';
import { THEME_STORAGE_KEY, ThemeService } from './theme.service';

describe('ThemeService', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  const create = () => TestBed.inject(ThemeService);

  it('usa "system" quando não há preferência salva', () => {
    expect(create().mode()).toBe('system');
  });

  it('lê a preferência salva', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    expect(create().mode()).toBe('dark');
  });

  it('ignora valores inválidos salvos', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'azul');
    expect(create().mode()).toBe('system');
  });

  it('persiste e aplica data-theme ao escolher o modo', () => {
    const service = create();
    service.setMode('dark');
    TestBed.tick();
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(service.resolved()).toBe('dark');
  });

  it('remove data-theme no modo "system"', () => {
    const service = create();
    service.setMode('light');
    TestBed.tick();
    service.setMode('system');
    TestBed.tick();
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
  });
});
