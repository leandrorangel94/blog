import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../../config/site.config';
import { Logo } from '../../../shared/components/logo/logo';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, Logo],
  template: `
    <footer class="footer">
      <div class="footer__inner">
        <div class="footer__brand">
          <app-logo [name]="site.name" />
          <p class="footer__tagline">{{ site.tagline }}</p>
        </div>
        <nav class="footer__nav" aria-label="Rodapé">
          @for (item of links; track item.path) {
            @if (item.file) {
              <a class="footer__link" [href]="item.path">{{ item.label }}</a>
            } @else {
              <a class="footer__link" [routerLink]="item.path">{{ item.label }}</a>
            }
          }
        </nav>
      </div>
      <p class="footer__copy">© {{ year }} {{ site.name }}. Todos os direitos reservados.</p>
    </footer>
  `,
  styleUrl: './footer.scss',
})
export class Footer {
  protected readonly site = SITE;
  protected readonly links = [...SITE.nav.slice(1), ...SITE.footerLinks];
  protected readonly year = new Date().getFullYear();
}
