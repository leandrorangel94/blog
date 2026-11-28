import { Component, computed, inject } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { ThemeMode, ThemeService } from '../../../core/services/theme.service';

interface ThemeOption {
  readonly mode: ThemeMode;
  readonly label: string;
  readonly icon: string;
}

const OPTIONS: readonly ThemeOption[] = [
  { mode: 'light', label: 'Claro', icon: 'light_mode' },
  { mode: 'dark', label: 'Escuro', icon: 'dark_mode' },
  { mode: 'system', label: 'Sistema', icon: 'contrast' },
];

@Component({
  selector: 'app-theme-toggle',
  imports: [MatIconButton, MatIcon, MatMenu, MatMenuItem, MatMenuTrigger],
  template: `
    <button
      mat-icon-button
      type="button"
      [matMenuTriggerFor]="menu"
      aria-label="Alterar tema"
      [attr.title]="'Tema: ' + current().label"
    >
      <mat-icon fontSet="material-symbols-outlined">{{ current().icon }}</mat-icon>
    </button>
    <mat-menu #menu="matMenu" xPosition="before">
      @for (option of options; track option.mode) {
        <button
          mat-menu-item
          type="button"
          role="menuitemradio"
          [attr.aria-checked]="theme.mode() === option.mode"
          (click)="theme.setMode(option.mode)"
        >
          <mat-icon fontSet="material-symbols-outlined">{{ option.icon }}</mat-icon>
          <span>{{ option.label }}</span>
        </button>
      }
    </mat-menu>
  `,
})
export class ThemeToggle {
  protected readonly theme = inject(ThemeService);
  protected readonly options = OPTIONS;
  protected readonly current = computed(
    () => OPTIONS.find((o) => o.mode === this.theme.mode()) ?? OPTIONS[2],
  );
}
