import {type BroRowDetailsElement, events} from '@table-bro/core';

import {type App, createApp} from 'vue';

import OrderDetails from './OrderDetails.vue';
import type {Order} from './orders';

/** The element of the details: the table gives it the row and the attribute server. */
class OrderDetailsElement extends HTMLElement implements BroRowDetailsElement<Order> {
  row!: Order;

  private app?: App;

  connectedCallback() {
    if (!this.app) {
      this.app = createApp(OrderDetails, {order: this.row, server: this.getAttribute('server') === 'true', onProgress: this.onProgress});
      this.app.mount(this);
    }
  }

  disconnectedCallback() {
    // The table moves the loaded details into their row: the element connects again at once
    queueMicrotask(() => {
      if (!this.isConnected) {
        this.app?.unmount();
        this.app = undefined;
      }
    });
  }

  private onProgress = (progress: number) => {
    this.dispatchEvent(new CustomEvent(events.detailsServerLoadedEvent, {detail: progress}));
  };
}

customElements.define('bro-cell-details', OrderDetailsElement);
