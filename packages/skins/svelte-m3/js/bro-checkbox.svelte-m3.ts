import {BroDom} from '@table-bro/core';

import {Checkbox} from 'm3-svelte';

import {BroM3SvelteElement, BroM3SvelteMarkup} from './bro-m3-svelte-element';

/**
 * The checkbox of the selection of rows: of a row, or of the header for the rows of its page. The table gives it its
 * state and its name as attributes, and a change sends the event bro-checkbox.
 */
export class BroM3SvelteCheckboxComponent extends BroM3SvelteElement {
  static get observedAttributes(): string[] {
    return ['checked', 'indeterminate', 'disabled'];
  }

  attributeChangedCallback(): void {
    this.update();
  }

  private input: HTMLInputElement | null = null;

  protected render(container: HTMLElement): void {
    // The checkbox of M3 Svelte draws the state of the input that it holds, in a label that takes the clicks on it
    const label = new BroDom(this.ownerDocument).createElement('label');

    label.className = 'bro-m3-svelte-checkbox';
    container.append(label);

    this.mountPart(Checkbox, label, {children: new BroM3SvelteMarkup().of('<input type="checkbox">')});

    const input = <HTMLInputElement>label.querySelector('input');

    input.setAttribute('aria-label', this.getAttribute('label') ?? '');
    input.addEventListener('change', () => this.emit('bro-checkbox', input.checked));

    this.input = input;
  }

  protected refresh(): void {
    if (this.input) {
      this.input.checked = (this.getAttribute('checked') === 'true');
      this.input.indeterminate = (this.getAttribute('indeterminate') === 'true');
      this.input.disabled = (this.getAttribute('disabled') === 'true');
    }
  }

  protected override unmounted(): void {
    this.input = null;
  }
}
