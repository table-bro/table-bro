import {useEffect, useState} from 'react';
import {createRoot, type Root} from 'react-dom/client';

import {type BroRowDetailsElement, events} from '@table-bro/core';

import type {Order} from './orders';

interface OrderDetailsProps {
  order: Order;
  server: boolean;
  onProgress: (progress: number) => void;
}

function OrderDetails({order, server, onProgress}: OrderDetailsProps) {
  const [progress, setProgress] = useState(server ? 0 : 1);

  // The table learns of the progress once the component has rendered: at 1 it opens the details with their content
  useEffect(() => {
    if (!server) {
      return;
    }

    if (progress > 0) {
      onProgress(progress);
    }

    if (progress < 1) {
      // Emulates the loading of the details: your server logic reports its progress from 0 to 1
      const timer = setTimeout(() => setProgress(Math.min(1, progress + 0.2)), 400);

      return () => clearTimeout(timer);
    }
  }, [progress]);

  return progress === 1 && <div>Some details here: {order.description}</div>;
}

/** The element of the details: the table gives it the row and the attribute server. */
class OrderDetailsElement extends HTMLElement implements BroRowDetailsElement<Order> {
  row!: Order;

  private root?: Root;

  connectedCallback() {
    if (!this.root) {
      this.root = createRoot(this);
      this.root.render(<OrderDetails order={this.row} server={this.getAttribute('server') === 'true'} onProgress={this.onProgress} />);
    }
  }

  disconnectedCallback() {
    // The table moves the loaded details into their row: the element connects again at once
    queueMicrotask(() => {
      if (!this.isConnected) {
        this.root?.unmount();
        this.root = undefined;
      }
    });
  }

  private onProgress = (progress: number) => {
    this.dispatchEvent(new CustomEvent(events.detailsServerLoadedEvent, {detail: progress}));
  };
}

customElements.define('bro-cell-details', OrderDetailsElement);
