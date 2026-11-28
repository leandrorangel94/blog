import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Tag } from '../../../core/models/post.model';

@Component({
  selector: 'app-tag-list',
  imports: [RouterLink],
  template: `
    @if (tags().length) {
      <ul class="tags" aria-label="Tags">
        @for (tag of tags(); track tag.id) {
          <li>
            <a class="tags__tag" routerLink="/artigos" [queryParams]="{ tag: tag.slug }">#{{ tag.name }}</a>
          </li>
        }
      </ul>
    }
  `,
  styleUrl: './tag-list.scss',
})
export class TagList {
  readonly tags = input.required<readonly Tag[]>();
}
