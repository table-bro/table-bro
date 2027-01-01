import {render} from 'solid-js/web';

import type {BroCellElement} from '@table-bro/core';

import type {Order} from '../orders';

/** The element of the cell: the table gives it the row and the column. */
class BroCellSwitch extends HTMLElement implements BroCellElement<Order> {
  row!: Order;

  private dispose?: () => void;

  connectedCallback() {
    if (!this.dispose) {
      this.dispose = render(() => <input type="checkbox" role="switch" checked={this.row.paid} />, this);
    }
  }

  disconnectedCallback() {
    // A sort moves the cell with its row: the element connects again at once
    queueMicrotask(() => {
      if (!this.isConnected) {
        this.dispose?.();
        this.dispose = undefined;
      }
    });
  }
}

customElements.define('bro-cell-switch', BroCellSwitch);
