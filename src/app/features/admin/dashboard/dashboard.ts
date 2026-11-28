import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Meta } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { EMPTY, catchError, startWith } from 'rxjs';
import { studioCreatePostUrl, studioEditPostUrl, studioHomeUrl } from '../../../core/config/studio-links';
import { AdminRepository } from '../../../core/data/admin.repository';
import { AdminPostStatus } from '../../../core/models/admin.model';
import { normalize } from '../../../core/utils/content.utils';

type StatusFilter = 'all' | AdminPostStatus;

const STATUS_LABEL: Readonly<Record<AdminPostStatus, string>> = {
  published: 'Publicado',
  scheduled: 'Agendado',
};

/**
 * Painel do editor. A criação/edição/publicação acontece no Sanity Studio
 * (com login e permissões do Sanity). Aqui há apenas dados públicos: nada sensível.
 */
@Component({
  selector: 'app-dashboard',
  imports: [DatePipe, DecimalPipe, ReactiveFormsModule, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  private readonly repository = inject(AdminRepository);

  protected readonly createUrl = studioCreatePostUrl();
  protected readonly studioUrl = studioHomeUrl();
  protected readonly editUrl = studioEditPostUrl;
  protected readonly statusLabel = STATUS_LABEL;

  /** true quando a lista não pôde ser carregada (rede, CORS do Sanity etc.). */
  protected readonly failed = signal(false);
  protected readonly posts = toSignal(
    this.repository.list().pipe(
      catchError(() => {
        this.failed.set(true);
        return EMPTY;
      }),
    ),
  );
  protected readonly status = signal<StatusFilter>('all');
  protected readonly search = new FormControl('', { nonNullable: true });
  private readonly term = toSignal(this.search.valueChanges.pipe(startWith('')), { initialValue: '' });

  protected readonly counts = computed(() => {
    const all = this.posts() ?? [];
    return {
      total: all.length,
      published: all.filter((p) => p.status === 'published').length,
      scheduled: all.filter((p) => p.status === 'scheduled').length,
    };
  });

  protected readonly visible = computed(() => {
    const term = normalize(this.term().trim());
    return (this.posts() ?? []).filter(
      (p) =>
        (this.status() === 'all' || p.status === this.status()) &&
        (!term || normalize(`${p.title} ${p.categoryName}`).includes(term)),
    );
  });

  protected readonly filters: readonly { value: StatusFilter; label: string }[] = [
    { value: 'all', label: 'Todos' },
    { value: 'published', label: 'Publicados' },
    { value: 'scheduled', label: 'Agendados' },
  ];

  constructor() {
    // O painel não deve ser indexado por buscadores.
    const meta = inject(Meta);
    meta.updateTag({ name: 'robots', content: 'noindex, nofollow' });
    inject(DestroyRef).onDestroy(() => meta.removeTag('name="robots"'));
  }
}
