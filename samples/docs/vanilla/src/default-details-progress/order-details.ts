import {type BroRowDetailsElement, events} from '@table-bro/core';

import type {Order} from './orders';

/** The element of the details: the table gives it the row and the attribute server. */
class OrderDetailsElement extends HTMLElement implements BroRowDetailsElement<Order> {
  row!: Order;

  private progress: number = 0;
  // The table moves the loaded details into their row, so the element connects again: the content renders once
  private rendered: boolean = false;
  private timer?: ReturnType<typeof setInterval>;

  connectedCallback() {
    if (this.rendered) {
      return;
    }

    if (this.getAttribute('server') !== 'true') {
      this.render();

      return;
    }

    // Emulates the loading of the details: your server logic reports its progress from 0 to 1
    this.timer = setInterval(() => {
      this.progress = Math.min(1, this.progress + 0.2);

      if (this.progress === 1) {
        clearInterval(this.timer);
        this.render();
      }

      this.dispatchEvent(new CustomEvent(events.detailsServerLoadedEvent, {detail: this.progress}));
    }, 400);
  }

  disconnectedCallback() {
    clearInterval(this.timer);
  }

  private render() {
    this.textContent = `Some details here: ${this.row.description}`;
    this.rendered = true;
  }
}

customElements.define('bro-cell-details', OrderDetailsElement);
