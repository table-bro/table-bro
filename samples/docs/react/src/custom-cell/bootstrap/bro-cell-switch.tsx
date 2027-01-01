import {createRoot, type Root} from 'react-dom/client';

import type {BroCellElement} from '@table-bro/core';

import type {Order} from '../orders';

/** The element of the cell: the table gives it the row and the column. */
class BroCellSwitch extends HTMLElement implements BroCellElement<Order> {
  row!: Order;

  private root?: Root;

  connectedCallback() {
    if (!this.root) {
      this.root = createRoot(this);
      this.root.render(<input type="checkbox" role="switch" defaultChecked={this.row.paid} />);
    }
  }

  disconnectedCallback() {
    // A sort moves the cell with its row: the element connects again at once
    queueMicrotask(() => {
      if (!this.isConnected) {
        this.root?.unmount();
        this.root = undefined;
      }
    });
  }
}

customElements.define('bro-cell-switch', BroCellSwitch);
