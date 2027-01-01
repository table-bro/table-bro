import type {BroCellElement} from '@table-bro/core';

import type {Order} from './orders';

/** The element of the cell: the table gives it the row and the column. */
class BroCellSwitch extends HTMLElement implements BroCellElement<Order> {
  row!: Order;

  connectedCallback() {
    // A sort moves the cell with its row, so the element connects again: the switch renders once
    if (this.firstChild) {
      return;
    }

    const input = document.createElement('input');

    input.type = 'checkbox';
    input.role = 'switch';
    input.checked = this.row.paid;
    this.append(input);
  }
}

customElements.define('bro-cell-switch', BroCellSwitch);
