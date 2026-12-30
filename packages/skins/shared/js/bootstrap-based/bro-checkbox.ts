import {type BroConfiguredElement, BroDom, BroHTMLElement, type BroResolvedConfig, type BroView, isPrerendered} from '@table-bro/core';

/**
 * The checkbox of the selection of rows: of a row, or of the header for the rows of its page. The table gives it its
 * state and its name as attributes, and a change sends the event bro-checkbox.
 */
export class BroCheckboxComponent extends BroHTMLElement implements BroView, BroConfiguredElement {
  static get observedAttributes(): string[] {
    return ['checked', 'indeterminate', 'disabled'];
  }

  config!: BroResolvedConfig;

  private input: HTMLInputElement | null = null;

  render(): void {
    const input = new BroDom(this.ownerDocument).createElement<HTMLInputElement>('input');

    input.setAttribute('type', 'checkbox');
    input.setAttribute('class', this.config.components.checkbox!.css!.input.className);
    input.setAttribute('aria-label', this.getAttribute('label') ?? '');

    input.addEventListener('change', () => this.dispatchEvent(new CustomEvent('bro-checkbox', {detail: input.checked})));

    this.input = input;
    this.renderState();
    this.append(input);
  }

  connectedCallback(): void {
    // An element of a prerendered table keeps its markup until the table renders its own elements in its place
    if (isPrerendered(this)) {
      return;
    }

    if (!this.firstChild) {
      this.render();
    }
  }

  attributeChangedCallback(): void {
    this.renderState();
  }

  /** The state of the checkbox from the attributes. */
  private renderState(): void {
    if (this.input) {
      this.input.checked = (this.getAttribute('checked') === 'true');
      this.input.indeterminate = (this.getAttribute('indeterminate') === 'true');
      this.input.disabled = (this.getAttribute('disabled') === 'true');
    }
  }
}
