import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TocItem } from '../../../core/models/content.model';

/** Sumário automático: links para âncoras (fragment) dos títulos do artigo. */
@Component({
  selector: 'app-toc',
  imports: [RouterLink],
  template: `
    @if (items().length) {
      <nav class="toc" aria-label="Sumário do artigo">
        <p class="toc__title">Neste artigo</p>
        <ol class="toc__list">
          @for (item of items(); track item.id) {
            <li class="toc__item" [class.toc__item--sub]="item.level > 2">
              <a class="toc__link" [routerLink]="[]" [fragment]="item.id" queryParamsHandling="preserve">{{ item.text }}</a>
            </li>
          }
        </ol>
      </nav>
    }
  `,
  styleUrl: './toc.scss',
})
export class Toc {
  readonly items = input.required<readonly TocItem[]>();
}
