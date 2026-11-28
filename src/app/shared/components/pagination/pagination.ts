import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Paginação por query param `pagina`, preservando os demais filtros. */
@Component({
  selector: 'app-pagination',
  imports: [RouterLink],
  template: `
    @if (pageCount() > 1) {
      <nav class="pagination" aria-label="Paginação">
        @if (page() > 1) {
          <a class="pagination__link" [routerLink]="[]" [queryParams]="{ pagina: page() - 1 }" queryParamsHandling="merge" rel="prev"
            >← Anterior</a
          >
        }
        @for (n of pages(); track n) {
          <a
            class="pagination__link"
            [class.pagination__link--current]="n === page()"
            [routerLink]="[]"
            [queryParams]="{ pagina: n }"
            queryParamsHandling="merge"
            [attr.aria-current]="n === page() ? 'page' : null"
            [attr.aria-label]="'Página ' + n"
            >{{ n }}</a
          >
        }
        @if (page() < pageCount()) {
          <a class="pagination__link" [routerLink]="[]" [queryParams]="{ pagina: page() + 1 }" queryParamsHandling="merge" rel="next"
            >Próxima →</a
          >
        }
      </nav>
    }
  `,
  styleUrl: './pagination.scss',
})
export class Pagination {
  readonly page = input.required<number>();
  readonly pageCount = input.required<number>();

  protected readonly pages = computed(() =>
    Array.from({ length: this.pageCount() }, (_, i) => i + 1),
  );
}
