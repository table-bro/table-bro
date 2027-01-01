import {createEffect, createSignal, onCleanup, Show} from 'solid-js';
import {render} from 'solid-js/web';

import {type BroRowDetailsElement, events} from '@table-bro/core';

import type {Order} from './orders';

interface OrderDetailsProps {
  order: Order;
  server: boolean;
  onProgress: (progress: number) => void;
}

function OrderDetails(props: OrderDetailsProps) {
  const [progress, setProgress] = createSignal(props.server ? 0 : 1);

  // The table learns of the progress once the component has rendered: at 1 it opens the details with their content
  createEffect(() => {
    const value = progress();

    if (!props.server) {
      return;
    }

    if (value > 0) {
      props.onProgress(value);
    }

    if (value < 1) {
      // Emulates the loading of the details: your server logic reports its progress from 0 to 1
      const timer = setTimeout(() => setProgress(Math.min(1, value + 0.2)), 400);

      onCleanup(() => clearTimeout(timer));
    }
  });

  return <Show when={progress() === 1}><div>Some details here: {props.order.description}</div></Show>;
}

/** The element of the details: the table gives it the row and the attribute server. */
class OrderDetailsElement extends HTMLElement implements BroRowDetailsElement<Order> {
  row!: Order;

  private dispose?: () => void;

  connectedCallback() {
    this.dispose ??= render(() => <OrderDetails order={this.row} server={this.getAttribute('server') === 'true'} onProgress={this.onProgress} />, this);
  }

  disconnectedCallback() {
    // The table moves the loaded details into their row: the element connects again at once
    queueMicrotask(() => {
      if (!this.isConnected) {
        this.dispose?.();
        this.dispose = undefined;
      }
    });
  }

  private onProgress = (progress: number) => {
    this.dispatchEvent(new CustomEvent(events.detailsServerLoadedEvent, {detail: progress}));
  };
}

customElements.define('bro-cell-details', OrderDetailsElement);
