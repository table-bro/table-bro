import type {BroCellElement} from '@table-bro/core';

import {mount, unmount} from 'svelte';

import type {Order} from './orders';
import OrderSwitch  from './OrderSwitch.svelte';

/** The element of the cell: the table gives it the row and the column. */
class BroCellSwitch extends HTMLElement implements BroCellElement<Order> {
  row!: Order;

  private cell?: Record<string, unknown>;

  connectedCallback() {
    if (!this.cell) {
      this.cell = mount(OrderSwitch, {target: this, props: {order: this.row}});
    }
  }

  disconnectedCallback() {
    // A sort moves the cell with its row: the element connects again at once
    queueMicrotask(() => {
      if (this.cell && !this.isConnected) {
        unmount(this.cell);
        this.cell = undefined;
      }
    });
  }
}

customElements.define('bro-cell-switch', BroCellSwitch);
