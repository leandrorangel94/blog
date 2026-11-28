import { Component, afterNextRender, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { SITE } from '../../core/config/site.config';
import { IS_DEMO_DATA } from '../../core/data/data-source';
import { PostRepository } from '../../core/data/post.repository';
import { Post } from '../../core/models/post.model';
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
  /** Texto de apoio do topo: aviso só no modo demonstração; com o CMS, o slogan do site. */
  protected readonly lead = IS_DEMO_DATA
    ? 'Conteúdo de exemplo (mock) para validar o layout. Os artigos reais virão do CMS.'
    : SITE.tagline;

  /** "Mais lidos": só no navegador, depois da hidratação (o HTML gerado no build não traz contagens). */
  protected readonly popular = signal<readonly Post[]>([]);

  constructor() {
    afterNextRender(() => {
      if (this.hasViewCounts) this.repository.popular(4).subscribe((posts) => this.popular.set(posts));
    });
  }

  protected readonly data = toSignal(
    forkJoin({
      featured: this.repository.featured(),
      recent: this.repository.list({ pageSize: RECENT_COUNT + 1 }),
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
