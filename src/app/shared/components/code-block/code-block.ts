import { Component, computed, input } from '@angular/core';
import { highlight } from '../../../core/utils/highlight.utils';

/** Bloco de código com destaque de sintaxe (tokens renderizados como <span>, sem innerHTML). */
@Component({
  selector: 'app-code-block',
  templateUrl: './code-block.html',
  styleUrl: './code-block.scss',
})
export class CodeBlock {
  readonly code = input.required<string>();
  readonly language = input('');

  protected readonly lineBreak = String.fromCharCode(10);
  protected readonly lines = computed(() => highlight(this.code(), this.language()));
}
