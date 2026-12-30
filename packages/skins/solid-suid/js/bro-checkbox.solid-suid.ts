import Checkbox from '@suid/material/Checkbox';

import {BroSuidElement, suid} from './bro-suid-element';

/**
 * The checkbox of the selection of rows: of a row, or of the header for the rows of its page. The table gives it its
 * state and its name as attributes, and a change sends the event bro-checkbox.
 */
export class BroSuidCheckboxComponent extends BroSuidElement {
  static get observedAttributes(): string[] {
    return ['checked', 'indeterminate', 'disabled'];
  }

  attributeChangedCallback(): void {
    this.update();
  }

  protected content() {
    const is = (name: string) => this.attribute(name) === 'true';

    return suid(Checkbox, {
      get checked() {
        return is('checked');
      },
      get indeterminate() {
        return is('indeterminate');
      },
      get disabled() {
        return is('disabled');
      },
      inputProps: {'aria-label': this.getAttribute('label') ?? undefined},
      onChange: (_event, checked) => this.emit('bro-checkbox', checked)
    });
  }
}
