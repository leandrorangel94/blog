import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { PostRepository } from '../../core/data/post.repository';

@Component({
  selector: 'app-tags',
  imports: [RouterLink],
  template: `
    <section class="taxonomy">
      <h1 class="taxonomy__title">Tags</h1>
      <ul class="taxonomy__cloud">
        @for (tag of tags(); track tag.id) {
          <li>
            <a class="taxonomy__pill" routerLink="/artigos" [queryParams]="{ tag: tag.slug }"
              >#{{ tag.name }} <span class="taxonomy__count">{{ tag.postCount }}</span></a
            >
          </li>
        }
      </ul>
    </section>
  `,
  styleUrl: './taxonomy.scss',
})
export class Tags {
  protected readonly tags = toSignal(inject(PostRepository).tags(), { initialValue: [] });
}
