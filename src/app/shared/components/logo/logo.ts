import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-logo',
  imports: [RouterLink],
  template: `<a class="logo" routerLink="/" [attr.aria-label]="name() + ' — página inicial'">
    {{ name() }}<span class="logo__dot" aria-hidden="true">.</span>
  </a>`,
  styleUrl: './logo.scss',
})
export class Logo {
  readonly name = input.required<string>();
}
