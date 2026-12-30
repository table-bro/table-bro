import Checkbox             from '@mui/material/Checkbox';
import {createElement as h} from 'react';

import {BroMuiElement} from './bro-mui-element';

/**
 * The checkbox of the selection of rows: of a row, or of the header for the rows of its page. The table gives it its
 * state and its name as attributes, and a change sends the event bro-checkbox.
 */
export class BroMuiCheckboxComponent extends BroMuiElement {
  static get observedAttributes(): string[] {
    return ['checked', 'indeterminate', 'disabled'];
  }

  attributeChangedCallback(): void {
    this.update();
  }

  protected content() {
    const is = (name: string) => this.getAttribute(name) === 'true';

    return h(Checkbox, {
      checked: is('checked'),
      indeterminate: is('indeterminate'),
      disabled: is('disabled'),
      slotProps: {input: {'aria-label': this.getAttribute('label') ?? undefined}},
      onChange: (_event, checked) => this.emit('bro-checkbox', checked)
    });
  }
}
