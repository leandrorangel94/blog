import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { COUNTS_BATCH_MAX, ViewCounter } from './view-counter';

/**
 * Totais de visualização exibidos nos cards e no artigo. Só existe no NAVEGADOR e depois da hidratação:
 * o HTML gerado no build não inclui contagens (ficariam velhas até o próximo deploy) e, assim, servidor e
 * navegador renderizam a mesma estrutura. Os pedidos dos cards da mesma tela são juntados em uma consulta.
 */
@Injectable({ providedIn: 'root' })
export class ViewsStore {
  private readonly counter = inject(ViewCounter);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private readonly totals = signal<Readonly<Record<string, number>>>({});
  private readonly asked = new Set<string>();
  private queue: string[] = [];
  private scheduled = false;

  /** Total conhecido do artigo (reativo), ou undefined enquanto não chegou. */
  views(slug: string): number | undefined {
    return this.totals()[slug];
  }

  /** Pede o total do artigo (uma vez por artigo). Sem contador ativo ou fora do navegador, não faz nada. */
  request(slug: string): void {
    if (!this.isBrowser || !this.counter.enabled || this.asked.has(slug)) return;
    this.asked.add(slug);
    this.queue.push(slug);
    if (this.scheduled) return;
    this.scheduled = true;
    setTimeout(() => this.flush());
  }

  private flush(): void {
    const slugs = this.queue;
    this.queue = [];
    this.scheduled = false;
    for (let i = 0; i < slugs.length; i += COUNTS_BATCH_MAX) {
      this.counter.counts(slugs.slice(i, i + COUNTS_BATCH_MAX)).subscribe((counts) => {
        this.totals.update((current) => ({ ...current, ...counts }));
      });
    }
  }
}
