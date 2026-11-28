import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { PostRepository } from '../../core/data/post.repository';
import { PostCard } from '../../shared/components/post-card/post-card';

const RECENT_COUNT = 6;

@Component({
  selector: 'app-home',
  imports: [RouterLink, PostCard],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  private readonly repository = inject(PostRepository);
  protected readonly hasViewCounts = this.repository.hasViewCounts;

  protected readonly data = toSignal(
    forkJoin({
      featured: this.repository.featured(),
      recent: this.repository.list({ pageSize: RECENT_COUNT + 1 }),
      popular: this.repository.popular(4),
      categories: this.repository.categories(),
      tags: this.repository.tags(),
    }),
  );

  /** Recentes sem repetir o destaque. */
  protected readonly recent = computed(() => {
    const data = this.data();
    if (!data) return [];
    return data.recent.items.filter((p) => p.id !== data.featured?.id).slice(0, RECENT_COUNT);
  });
}
