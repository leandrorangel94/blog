import { Component, output } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-search-field',
  imports: [ReactiveFormsModule, MatIcon],
  template: `
    <form class="search" role="search" (submit)="submit($event)">
      <mat-icon class="search__icon" fontSet="material-symbols-outlined" aria-hidden="true"
        >search</mat-icon
      >
      <input
        class="search__input"
        type="search"
        name="q"
        placeholder="Pesquisar artigos"
        aria-label="Pesquisar artigos"
        autocomplete="off"
        [formControl]="query"
      />
    </form>
  `,
  styleUrl: './search-field.scss',
})
export class SearchField {
  protected readonly query = new FormControl('', { nonNullable: true });
  readonly searched = output<string>();

  protected submit(event: Event): void {
    event.preventDefault();
    const term = this.query.value.trim();
    if (term) this.searched.emit(term);
  }
}
