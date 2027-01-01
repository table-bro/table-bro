import type {BroCellElement} from '@table-bro/core';

import {type App, createApp} from 'vue';

import type {Order} from '../orders';
import OrderSwitch  from './OrderSwitch.vue';

/** The element of the cell: the table gives it the row and the column. */
class BroCellSwitch extends HTMLElement implements BroCellElement<Order> {
  row!: Order;

  private app?: App;

  connectedCallback() {
    if (!this.app) {
      this.app = createApp(OrderSwitch, {order: this.row});
      this.app.mount(this);
    }
  }

  disconnectedCallback() {
    // A sort moves the cell with its row: the element connects again at once
    queueMicrotask(() => {
      if (!this.isConnected) {
        this.app?.unmount();
        this.app = undefined;
      }
    });
  }
}

customElements.define('bro-cell-switch', BroCellSwitch);
