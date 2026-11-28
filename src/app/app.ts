import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { IS_DEMO_DATA } from './core/data/data-source';
import { Header } from './core/layout/header/header';
import { Footer } from './core/layout/footer/footer';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer],
  template: `
    <a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
    @if (demo) {
      <p class="demo-banner" role="note">
        Modo demonstração: dados de exemplo. Configure o CMS (docs/CONFIGURACAO-CMS.md) para exibir conteúdo real.
      </p>
    }
    <app-header />
    <main id="conteudo" class="main" tabindex="-1"><router-outlet /></main>
    <app-footer />
  `,
  styleUrl: './app.scss',
})
export class App {
  protected readonly demo = IS_DEMO_DATA;
}
