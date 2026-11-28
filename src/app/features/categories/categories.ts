import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { PostRepository } from '../../core/data/post.repository';

@Component({
  selector: 'app-categories',
  imports: [RouterLink],
  template: `
    <section class="taxonomy">
      <h1 class="taxonomy__title">Categorias</h1>
      <ul class="taxonomy__grid grid gap-4 sm:grid-cols-2">
        @for (category of categories(); track category.id) {
          <li>
            <a class="taxonomy__card" routerLink="/artigos" [queryParams]="{ categoria: category.slug }">
              <span class="taxonomy__name">{{ category.name }}</span>
              <span class="taxonomy__desc">{{ category.description }}</span>
              <span class="taxonomy__count">{{ category.postCount }} {{ category.postCount === 1 ? 'artigo' : 'artigos' }}</span>
            </a>
          </li>
        }
      </ul>
    </section>
  `,
  styleUrl: '../tags/taxonomy.scss',
})
export class Categories {
  protected readonly categories = toSignal(inject(PostRepository).categories(), { initialValue: [] });
}
