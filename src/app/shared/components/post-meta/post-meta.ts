import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, effect, inject, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { ViewsStore } from '../../../core/data/views/views-store';
import { Post } from '../../../core/models/post.model';

@Component({
  selector: 'app-post-meta',
  imports: [DatePipe, DecimalPipe, MatIcon],
  template: `
    <ul class="meta" [class.meta--compact]="compact()">
      @if (!compact()) {
        <li class="meta__item">{{ post().author.name }}</li>
      }
      <li class="meta__item">
        <time [attr.datetime]="post().publishedAt">{{ post().publishedAt | date: dateFormat() }}</time>
      </li>
      <li class="meta__item">
        <mat-icon class="meta__icon" fontSet="material-symbols-outlined" aria-hidden="true">schedule</mat-icon>
        {{ post().readingTimeMinutes }} min de leitura
      </li>
      @if (views() > 0) {
        <li class="meta__item">
          <mat-icon class="meta__icon" fontSet="material-symbols-outlined" aria-hidden="true">visibility</mat-icon>
          {{ views() | number }} {{ views() === 1 ? 'visualização' : 'visualizações' }}
        </li>
      }
    </ul>
  `,
  styleUrl: './post-meta.scss',
})
export class PostMeta {
  readonly post = input.required<Post>();
  readonly compact = input(false);

  private readonly store = inject(ViewsStore);

  /** O maior entre o total do artigo e o consultado no navegador (as visualizações só aumentam). */
  protected readonly views = computed(() => Math.max(this.post().views, this.store.views(this.post().slug) ?? 0));

  constructor() {
    effect(() => this.store.request(this.post().slug));
  }

  protected dateFormat(): string {
    return this.compact() ? 'd MMM y' : "d 'de' MMMM 'de' y";
  }
}
