import { Injectable, Injector, inject } from '@angular/core';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { SeoService } from './seo.service';

/**
 * A cada navegação aplica título e metadados padrão da rota (via SeoService).
 * O SeoService é obtido sob demanda para evitar dependência circular com o Router.
 */
@Injectable({ providedIn: 'root' })
export class SeoTitleStrategy extends TitleStrategy {
  private readonly injector = inject(Injector);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    this.injector.get(SeoService).applyRouteDefaults(snapshot.url, this.buildTitle(snapshot));
  }
}
