import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../core/services/seo.service';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <section class="not-found">
      <p class="not-found__code">404</p>
      <h1 class="not-found__title">Página não encontrada</h1>
      <p>O endereço pode estar incorreto ou a página ainda não foi criada.</p>
      <a class="not-found__link" routerLink="/">Voltar ao início</a>
    </section>
  `,
  styles: `
    .not-found {
      text-align: center;
      padding: 3rem 0;
    }
    .not-found__code {
      font-family: var(--blog-font-serif);
      font-size: 5rem;
      margin: 0;
      color: var(--blog-accent);
    }
    .not-found__title {
      margin: 0 0 0.5rem;
    }
    .not-found__link {
      color: var(--blog-accent);
      font-weight: 600;
    }
  `,
})
export class NotFound {
  constructor() {
    inject(SeoService).markNoIndex();
  }
}
