import { DatePipe } from '@angular/common';
import { Component, effect, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { switchMap } from 'rxjs';
import { SITE } from '../../core/config/site.config';
import { PageRepository } from '../../core/data/page.repository';
import { SeoService } from '../../core/services/seo.service';
import { ArticleBody } from '../../shared/components/article-body/article-body';
import { NotFound } from '../not-found/not-found';

/**
 * Página institucional (Sobre, Contato, Privacidade...). O "slug" vem dos dados da rota
 * e o conteúdo, do documento "Página" do CMS. Sem a página publicada, mostra "não encontrada".
 */
@Component({
  selector: 'app-page',
  imports: [DatePipe, ArticleBody, NotFound],
  templateUrl: './page.html',
  styleUrl: './page.scss',
})
export class Page {
  private readonly repository = inject(PageRepository);
  private readonly seo = inject(SeoService);

  /** Preenchido pelo roteador a partir de `data: { slug }` (withComponentInputBinding). */
  readonly slug = input.required<string>();

  /** undefined = carregando; null = não encontrada. */
  protected readonly page = toSignal(toObservable(this.slug).pipe(switchMap((slug) => this.repository.getBySlug(slug))));

  constructor() {
    effect(() => {
      const page = this.page();
      if (!page) return; // "não encontrada" já marca noindex no componente NotFound
      this.seo.set({
        title: page.title,
        description: page.description || SITE.tagline,
        path: `/${page.slug}`,
        type: 'website',
      });
    });
  }
}
