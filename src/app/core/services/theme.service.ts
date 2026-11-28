import { DOCUMENT } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export type ThemeMode = 'light' | 'dark' | 'system';

export const THEME_STORAGE_KEY = 'blog-theme';
const MODES: readonly ThemeMode[] = ['light', 'dark', 'system'];

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private readonly systemDark = signal(false);

  /** Preferência escolhida pelo usuário. */
  readonly mode = signal<ThemeMode>('system');

  /** Tema efetivamente aplicado (resolve "system"). */
  readonly resolved = computed<'light' | 'dark'>(() =>
    this.mode() === 'system' ? (this.systemDark() ? 'dark' : 'light') : (this.mode() as 'light' | 'dark'),
  );

  constructor() {
    if (this.isBrowser) {
      this.mode.set(this.readStored());
      const query = window.matchMedia?.('(prefers-color-scheme: dark)');
      if (query) {
        this.systemDark.set(query.matches);
        query.addEventListener('change', (event) => this.systemDark.set(event.matches));
      }
    }

    effect(() => {
      const root = this.document.documentElement;
      if (this.mode() === 'system') root.removeAttribute('data-theme');
      else root.setAttribute('data-theme', this.mode());
    });
  }

  setMode(mode: ThemeMode): void {
    this.mode.set(mode);
    this.store(mode);
  }

  private readStored(): ThemeMode {
    try {
      const value = localStorage.getItem(THEME_STORAGE_KEY);
      return MODES.includes(value as ThemeMode) ? (value as ThemeMode) : 'system';
    } catch {
      return 'system';
    }
  }

  private store(mode: ThemeMode): void {
    if (!this.isBrowser) return;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {
      /* armazenamento indisponível (modo privado): a preferência vale só na sessão */
    }
  }
}
