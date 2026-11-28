import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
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
      @if (post().views > 0) {
        <li class="meta__item">
          <mat-icon class="meta__icon" fontSet="material-symbols-outlined" aria-hidden="true">visibility</mat-icon>
          {{ post().views | number }} {{ post().views === 1 ? 'visualização' : 'visualizações' }}
        </li>
      }
    </ul>
  `,
  styleUrl: './post-meta.scss',
})
export class PostMeta {
  readonly post = input.required<Post>();
  readonly compact = input(false);

  protected dateFormat(): string {
    return this.compact() ? 'd MMM y' : "d 'de' MMMM 'de' y";
  }
}
