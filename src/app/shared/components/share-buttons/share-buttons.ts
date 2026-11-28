import { isPlatformBrowser } from '@angular/common';
import { Component, PLATFORM_ID, computed, inject, input, signal } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { buildShareLinks } from '../../../core/utils/share.utils';

type CopyState = 'idle' | 'copied' | 'failed';

@Component({
  selector: 'app-share-buttons',
  imports: [MatIcon],
  templateUrl: './share-buttons.html',
  styleUrl: './share-buttons.scss',
})
export class ShareButtons {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /** URL absoluta do artigo. */
  readonly url = input.required<string>();
  readonly title = input.required<string>();

  protected readonly links = computed(() => buildShareLinks(this.url(), this.title()));
  protected readonly copyState = signal<CopyState>('idle');
  /** O botão nativo só aparece onde o navegador oferece a Web Share API (celulares, principalmente). */
  protected readonly canShare = this.isBrowser && typeof navigator.share === 'function';

  protected readonly statusMessage = computed(() => {
    switch (this.copyState()) {
      case 'copied':
        return 'Link copiado.';
      case 'failed':
        return 'Não foi possível copiar. Copie o endereço pela barra do navegador.';
      default:
        return '';
    }
  });

  protected async copy(): Promise<void> {
    let copied: boolean;
    try {
      await navigator.clipboard.writeText(this.url());
      copied = true;
    } catch {
      // API indisponível (página sem HTTPS, navegador embutido) ou permissão negada: tenta o método antigo.
      copied = this.copyWithSelection();
    }
    this.copyState.set(copied ? 'copied' : 'failed');
    setTimeout(() => this.copyState.set('idle'), 3000);
  }

  /** Alternativa que funciona sem a API de área de transferência: seleciona um campo temporário e copia. */
  private copyWithSelection(): boolean {
    const field = document.createElement('textarea');
    field.value = this.url();
    field.setAttribute('readonly', '');
    field.setAttribute('aria-hidden', 'true');
    field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;';
    document.body.appendChild(field);
    try {
      field.select();
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      field.remove();
    }
  }

  protected async nativeShare(): Promise<void> {
    try {
      await navigator.share({ title: this.title(), url: this.url() });
    } catch {
      // o usuário cancelou o compartilhamento: nada a fazer
    }
  }
}
