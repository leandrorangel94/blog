import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Post } from '../../../core/models/post.model';
import { PostMeta } from '../post-meta/post-meta';
import { TagList } from '../tag-list/tag-list';

export type PostCardVariant = 'default' | 'featured' | 'compact';

@Component({
  selector: 'app-post-card',
  imports: [RouterLink, PostMeta, TagList],
  templateUrl: './post-card.html',
  styleUrl: './post-card.scss',
})
export class PostCard {
  readonly post = input.required<Post>();
  readonly variant = input<PostCardVariant>('default');
  /** A primeira imagem da página deve carregar com prioridade (LCP). */
  readonly priority = input(false);
  /** Nível do título do card: 2 quando não há seção (h2) acima, 3 dentro de seções. */
  readonly headingLevel = input<2 | 3>(3);
}
