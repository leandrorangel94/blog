import { NgTemplateOutlet } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TextSpan } from '../../../core/models/content.model';
import { isExternalHref, isSafeHref } from '../../../core/utils/content.utils';

/** Renderiza trechos de texto formatado a partir de JSON (sem innerHTML). */
@Component({
  selector: 'app-rich-text',
  imports: [NgTemplateOutlet, RouterLink],
  template: `
    <ng-template #content let-span>
      <span
        [class.rt--bold]="span.marks?.includes('bold')"
        [class.rt--italic]="span.marks?.includes('italic')"
        [class.rt--underline]="span.marks?.includes('underline')"
        [class.rt--strike]="span.marks?.includes('strike')"
        [class.rt--code]="span.marks?.includes('code')"
        >{{ span.text }}</span
      >
    </ng-template>
    @for (span of spans(); track $index) {
      @if (span.href && isSafe(span.href)) {
        @if (isExternal(span.href)) {
          <a class="rt__link" [href]="span.href" target="_blank" rel="noopener noreferrer">
            <ng-container *ngTemplateOutlet="content; context: { $implicit: span }" />
          </a>
        } @else if (span.href.startsWith('/')) {
          <a class="rt__link" [routerLink]="span.href">
            <ng-container *ngTemplateOutlet="content; context: { $implicit: span }" />
          </a>
        } @else {
          <a class="rt__link" [href]="span.href">
            <ng-container *ngTemplateOutlet="content; context: { $implicit: span }" />
          </a>
        }
      } @else {
        <ng-container *ngTemplateOutlet="content; context: { $implicit: span }" />
      }
    }
  `,
  styleUrl: './rich-text.scss',
})
export class RichText {
  readonly spans = input.required<readonly TextSpan[]>();

  protected isSafe(href: string): boolean {
    return isSafeHref(href);
  }
  protected isExternal(href: string): boolean {
    return isExternalHref(href);
  }
}
