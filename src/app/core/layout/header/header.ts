import { Component, HostListener, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { animate, style, transition, trigger } from '@angular/animations';
import { SITE } from '../../config/site.config';
import { Logo } from '../../../shared/components/logo/logo';
import { SearchField } from '../../../shared/components/search-field/search-field';
import { ThemeToggle } from '../../../shared/components/theme-toggle/theme-toggle';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, MatIconButton, MatIcon, Logo, SearchField, ThemeToggle],
  templateUrl: './header.html',
  styleUrl: './header.scss',
  animations: [
    trigger('panel', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(-8px)' }),
        animate('180ms ease-out', style({ opacity: 1, transform: 'none' })),
      ]),
      transition(':leave', [
        animate('120ms ease-in', style({ opacity: 0, transform: 'translateY(-8px)' })),
      ]),
    ]),
  ],
})
export class Header {
  private readonly router = inject(Router);

  protected readonly site = SITE;
  protected readonly menuOpen = signal(false);

  constructor() {
    // Fecha o menu mobile ao navegar.
    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.menuOpen.set(false));
  }

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  @HostListener('document:keydown.escape')
  protected closeMenu(): void {
    this.menuOpen.set(false);
  }

  protected search(term: string): void {
    this.menuOpen.set(false);
    void this.router.navigate(['/busca'], { queryParams: { q: term } });
  }
}
