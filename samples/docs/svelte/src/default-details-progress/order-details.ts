import {type BroRowDetailsElement, events} from '@table-bro/core';

import {mount, unmount} from 'svelte';

import OrderDetails from './OrderDetails.svelte';
import type {Order} from './orders';

/** The element of the details: the table gives it the row and the attribute server. */
class OrderDetailsElement extends HTMLElement implements BroRowDetailsElement<Order> {
  row!: Order;

  private details?: Record<string, unknown>;

  connectedCallback() {
    if (!this.details) {
      this.details = mount(OrderDetails, {target: this, props: {order: this.row, server: this.getAttribute('server') === 'true', onProgress: this.onProgress}});
    }
  }

  disconnectedCallback() {
    // The table moves the loaded details into their row: the element connects again at once
    queueMicrotask(() => {
      if (this.details && !this.isConnected) {
        unmount(this.details);
        this.details = undefined;
      }
    });
  }

  private onProgress = (progress: number) => {
    this.dispatchEvent(new CustomEvent(events.detailsServerLoadedEvent, {detail: progress}));
  };
}

customElements.define('bro-cell-details', OrderDetailsElement);
