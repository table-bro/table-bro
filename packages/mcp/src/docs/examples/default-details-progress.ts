// Written by npm run sync:docs-examples from samples/docs: change the files there
import type {BroDocExampleFiles} from '../examples.js';

/** The code of the example default-details-progress in each framework. */
export const defaultDetailsProgressFiles: BroDocExampleFiles = {
  angular: [
    {file: 'default-details-progress.ts', language: 'ts', code: `import {ChangeDetectionStrategy, Component, signal} from '@angular/core';

import {TableBroNg}                                       from '@table-bro/angular';
import {type BroCol, type BroConfig, type BroRow, events} from '@table-bro/core';

interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

@Component({
  selector: 'app-orders',
  template: \`
    <table-bro-ng [cols]="cols()" [rows]="rows()" [conf]="conf()"></table-bro-ng>\`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TableBroNg
  ]
})
export class OrdersComponent {
  cols = signal<BroCol<Order>[]>([
    {title: 'Description', name: 'description'},
    {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'},
    {
      title: '',
      name: 'details',
      component: {selector: 'bro-details-button', attrs: {title: 'Details', name: events.detailsToggleEvent}, event: 'action'}
    }
  ]);

  rows = signal<Order[]>([
    {id: 1, description: 'Ergonomic Steel Chair', price: 80},
    {id: 2, description: 'Handcrafted Wooden Table', price: 57},
    {id: 3, description: 'Sleek Granite Lamp', price: 13}
  ]);

  conf = signal<BroConfig<Order>>({
    skin: 'mat',
    rowDetailsComponent: 'bro-cell-details', // your Details-component as a Custom Element

    rowDetailsServer: true,
    rowDetailsProgressMode: 'determinate'
  });
}
`},
    {file: 'order-details.component.ts', language: 'ts', code: `import {ChangeDetectionStrategy, Component, EventEmitter, Input, type OnDestroy, type OnInit, Output, signal} from '@angular/core';

import type {BroRow, BroRowDetailsElement} from '@table-bro/core';

interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

@Component({
  template: \`
    @if (loaded()) {
      <div>Some details here: {{ row.description }}</div>
    }\`,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OrderDetailsComponent implements OnInit, OnDestroy, BroRowDetailsElement<Order> {
  @Input() row!: Order;
  @Input() server?: string;

  // The Custom Element of the component dispatches the output as the event of its name
  @Output('bro-details-server-loaded') progressChange = new EventEmitter<number>();

  loaded = signal(false);

  private progress: number = 0;
  private timer?: ReturnType<typeof setInterval>;

  ngOnInit() {
    if (this.server !== 'true') {
      this.loaded.set(true);

      return;
    }

    // Emulates the loading of the details: your server logic reports its progress from 0 to 1
    this.timer = setInterval(() => {
      this.progress = Math.min(1, this.progress + 0.2);

      if (this.progress < 1) {
        this.progressChange.emit(this.progress);

        return;
      }

      clearInterval(this.timer);
      this.loaded.set(true);

      // The next turn of the event loop: the details render their content before the table measures them
      setTimeout(() => this.progressChange.emit(1));
    }, 400);
  }

  ngOnDestroy() {
    clearInterval(this.timer);
  }
}
`},
    {file: 'app.config.ts', language: 'ts', code: `import {type ApplicationConfig, inject, Injector, provideAppInitializer} from '@angular/core';
import {createCustomElement}                                             from '@angular/elements';

import {provideTableBroMatSkin} from '@table-bro/angular-material';

import {OrderDetailsComponent} from './order-details.component';

export const appConfig: ApplicationConfig = {
  providers: [
    provideTableBroMatSkin(),
    // The details are a Custom Element with the inputs row and server
    provideAppInitializer(() => customElements.define('bro-cell-details', createCustomElement(OrderDetailsComponent, {injector: inject(Injector)})))
  ]
};
`, bootstrap: `import {type ApplicationConfig, inject, Injector, provideAppInitializer} from '@angular/core';
import {createCustomElement}                                             from '@angular/elements';

import {OrderDetailsComponent} from './order-details.component';

export const appConfig: ApplicationConfig = {
  providers: [
    // The details are a Custom Element with the inputs row and server
    provideAppInitializer(() => customElements.define('bro-cell-details', createCustomElement(OrderDetailsComponent, {injector: inject(Injector)})))
  ]
};
`}
  ],
  react: [
    {file: 'order-details.tsx', language: 'tsx', code: `import {useEffect, useState} from 'react';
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
`},
    {file: 'OrdersTable.tsx', language: 'tsx', code: `import {useEffect, useRef} from 'react';

import type {TableBroHTMLElement} from '@table-bro/core';

import {cols, conf, orders} from './orders';

export function OrdersTable() {
  const table = useRef<TableBroHTMLElement>(null);

  useEffect(() => {
    const element = table.current!;

    // The table renders after the effects of React, which render the elements of the skin
    queueMicrotask(() => element.configure({cols, rows: orders, conf}));
  }, []);

  return <table-bro ref={table}></table-bro>;
}
`},
    {file: 'orders.ts', language: 'ts', code: `import {type BroCol, type BroConfig, type BroRow, events} from '@table-bro/core';

import './order-details';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'},
  {
    title: '',
    name: 'details',
    component: {selector: 'bro-details-button', attrs: {title: 'Details', name: events.detailsToggleEvent}, event: 'action'}
  }
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57},
  {id: 3, description: 'Sleek Granite Lamp', price: 13}
];

export const conf: BroConfig<Order> = {
  skin: 'mui',
  rowDetailsComponent: 'bro-cell-details', // your Details-component as a Custom Element

  rowDetailsServer: true,
  rowDetailsProgressMode: 'determinate'
};
`}
  ],
  solid: [
    {file: 'order-details.tsx', language: 'tsx', code: `import {createEffect, createSignal, onCleanup, Show} from 'solid-js';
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
`},
    {file: 'OrdersTable.tsx', language: 'tsx', code: `import {onMount} from 'solid-js';

import type {TableBroHTMLElement} from '@table-bro/core';

import {cols, conf, orders} from './orders';

export function OrdersTable() {
  let table!: TableBroHTMLElement;

  onMount(() => table.configure({cols, rows: orders, conf}));

  return <table-bro ref={table}></table-bro>;
}
`},
    {file: 'orders.ts', language: 'ts', code: `import {type BroCol, type BroConfig, type BroRow, events} from '@table-bro/core';

import './order-details';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'},
  {
    title: '',
    name: 'details',
    component: {selector: 'bro-details-button', attrs: {title: 'Details', name: events.detailsToggleEvent}, event: 'action'}
  }
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57},
  {id: 3, description: 'Sleek Granite Lamp', price: 13}
];

export const conf: BroConfig<Order> = {
  skin: 'suid',
  rowDetailsComponent: 'bro-cell-details', // your Details-component as a Custom Element

  rowDetailsServer: true,
  rowDetailsProgressMode: 'determinate'
};
`}
  ],
  svelte: [
    {file: 'OrderDetails.svelte', language: 'svelte', code: `<script lang="ts">
  import {untrack} from 'svelte';

  import type {Order} from './orders';

  const {order, server, onProgress}: {order: Order; server: boolean; onProgress: (progress: number) => void} = $props();

  let progress = $state(untrack(() => server) ? 0 : 1);

  // The table learns of the progress once the component has rendered: at 1 it opens the details with their content
  $effect(() => {
    if (!server) {
      return;
    }

    if (progress > 0) {
      onProgress(progress);
    }

    if (progress < 1) {
      // Emulates the loading of the details: your server logic reports its progress from 0 to 1
      const timer = setTimeout(() => progress = Math.min(1, progress + 0.2), 400);

      return () => clearTimeout(timer);
    }
  });
</script>

{#if progress === 1}<div>Some details here: {order.description}</div>{/if}
`},
    {file: 'order-details.ts', language: 'ts', code: `import {type BroRowDetailsElement, events} from '@table-bro/core';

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
`},
    {file: 'OrdersTable.svelte', language: 'svelte', code: `<script lang="ts">
  import {onMount} from 'svelte';

  import type {TableBroHTMLElement} from '@table-bro/core';

  import {cols, conf, orders} from './orders';

  let table: TableBroHTMLElement;

  onMount(() => table.configure({cols, rows: orders, conf}));
</script>

<table-bro bind:this={table}></table-bro>
`},
    {file: 'orders.ts', language: 'ts', code: `import {type BroCol, type BroConfig, type BroRow, events} from '@table-bro/core';

import './order-details';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'},
  {
    title: '',
    name: 'details',
    component: {selector: 'bro-details-button', attrs: {title: 'Details', name: events.detailsToggleEvent}, event: 'action'}
  }
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57},
  {id: 3, description: 'Sleek Granite Lamp', price: 13}
];

export const conf: BroConfig<Order> = {
  skin: 'm3-svelte',
  rowDetailsComponent: 'bro-cell-details', // your Details-component as a Custom Element

  rowDetailsServer: true,
  rowDetailsProgressMode: 'determinate'
};
`}
  ],
  vue: [
    {file: 'OrderDetails.vue', language: 'vue', code: `<script setup lang="ts">
import {onMounted, onUnmounted, ref, watch} from 'vue';

import type {Order} from './orders';

const {order, server, onProgress} = defineProps<{order: Order; server: boolean; onProgress: (progress: number) => void}>();

const progress = ref(server ? 0 : 1);

let timer: ReturnType<typeof setInterval>;

// The table learns of the progress once the component has rendered: at 1 it opens the details with their content
watch(progress, value => onProgress(value), {flush: 'post'});

// Emulates the loading of the details: your server logic reports its progress from 0 to 1
onMounted(() => {
  if (server) {
    timer = setInterval(() => {
      progress.value = Math.min(1, progress.value + 0.2);

      if (progress.value === 1) {
        clearInterval(timer);
      }
    }, 400);
  }
});

onUnmounted(() => clearInterval(timer));
</script>

<template>
  <div v-if="progress === 1">Some details here: {{ order.description }}</div>
</template>
`},
    {file: 'order-details.ts', language: 'ts', code: `import {type BroRowDetailsElement, events} from '@table-bro/core';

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
`},
    {file: 'OrdersTable.vue', language: 'vue', code: `<script setup lang="ts">
import {onMounted, useTemplateRef} from 'vue';

import type {TableBroHTMLElement} from '@table-bro/core';

import {cols, conf, orders} from './orders';

const table = useTemplateRef<TableBroHTMLElement>('table');

onMounted(() => table.value!.configure({cols, rows: orders, conf}));
</script>

<template>
  <table-bro ref="table"></table-bro>
</template>
`},
    {file: 'orders.ts', language: 'ts', code: `import {type BroCol, type BroConfig, type BroRow, events} from '@table-bro/core';

import './order-details';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'},
  {
    title: '',
    name: 'details',
    component: {selector: 'bro-details-button', attrs: {title: 'Details', name: events.detailsToggleEvent}, event: 'action'}
  }
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57},
  {id: 3, description: 'Sleek Granite Lamp', price: 13}
];

export const conf: BroConfig<Order> = {
  skin: 'vuetify',
  rowDetailsComponent: 'bro-cell-details', // your Details-component as a Custom Element

  rowDetailsServer: true,
  rowDetailsProgressMode: 'determinate'
};
`}
  ],
  vanilla: [
    {file: 'order-details.ts', language: 'ts', code: `import {type BroRowDetailsElement, events} from '@table-bro/core';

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
    this.textContent = \`Some details here: \${this.row.description}\`;
    this.rendered = true;
  }
}

customElements.define('bro-cell-details', OrderDetailsElement);
`},
    {file: 'orders-table.ts', language: 'ts', code: `import {cols, conf, orders} from './orders';

const table = document.createElement('table-bro');

table.configure({cols, rows: orders, conf});
document.body.append(table);
`},
    {file: 'orders.ts', language: 'ts', code: `import {type BroCol, type BroConfig, type BroRow, events} from '@table-bro/core';

import './order-details';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'},
  {
    title: '',
    name: 'details',
    component: {selector: 'bro-details-button', attrs: {title: 'Details', name: events.detailsToggleEvent}, event: 'action'}
  }
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57},
  {id: 3, description: 'Sleek Granite Lamp', price: 13}
];

export const conf: BroConfig<Order> = {
  skin: 'bs',
  rowDetailsComponent: 'bro-cell-details', // your Details-component as a Custom Element

  rowDetailsServer: true,
  rowDetailsProgressMode: 'determinate'
};
`}
  ]
};
