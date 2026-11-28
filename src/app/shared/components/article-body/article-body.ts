import { Component, computed, inject, input } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ContentBlock } from '../../../core/models/content.model';
import { buildToc, isValidYoutubeId } from '../../../core/utils/content.utils';
import { CodeBlock } from '../code-block/code-block';
import { RichText } from '../rich-text/rich-text';

interface RenderedBlock {
  readonly block: ContentBlock;
  readonly id: string | null;
}

@Component({
  selector: 'app-article-body',
  imports: [CodeBlock, RichText],
  templateUrl: './article-body.html',
  styleUrl: './article-body.scss',
})
export class ArticleBody {
  private readonly sanitizer = inject(DomSanitizer);

  readonly content = input.required<readonly ContentBlock[]>();

  /** Associa a cada título o mesmo id usado pelo sumário. */
  protected readonly blocks = computed<RenderedBlock[]>(() => {
    const toc = buildToc(this.content());
    let index = 0;
    return this.content().map((block) => ({
      block,
      id: block.type === 'heading' ? toc[index++].id : null,
    }));
  });

  /** Só incorpora IDs de vídeo válidos, em domínio fixo (youtube-nocookie). */
  protected videoUrl(videoId: string): SafeResourceUrl | null {
    return isValidYoutubeId(videoId)
      ? this.sanitizer.bypassSecurityTrustResourceUrl(`https://www.youtube-nocookie.com/embed/${videoId}`)
      : null;
  }
}
