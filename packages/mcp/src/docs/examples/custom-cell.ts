// Written by npm run sync:docs-examples from samples/docs: change the files there
import type {BroDocExampleFiles} from '../examples.js';

/** The code of the example custom-cell in each framework. */
export const customCellFiles: BroDocExampleFiles = {
  angular: [
    {file: 'bro-cell-switch.component.ts', language: 'ts', code: `import {ChangeDetectionStrategy, Component, Input} from '@angular/core';

import {MatSlideToggle}              from '@angular/material/slide-toggle';
import type {BroCellElement, BroRow} from '@table-bro/core';

interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
  paid: boolean;
}

@Component({
  template: \`
    <mat-slide-toggle [hideIcon]="true" [checked]="row.paid"></mat-slide-toggle>\`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatSlideToggle
  ]
})
export class BroCellSwitchComponent implements BroCellElement<Order> {
  @Input() row!: Order;
}
`, bootstrap: `import {ChangeDetectionStrategy, Component, Input} from '@angular/core';

import type {BroCellElement, BroRow} from '@table-bro/core';

interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
  paid: boolean;
}

@Component({
  template: \`
    <input type="checkbox" role="switch" [checked]="row.paid">\`,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BroCellSwitchComponent implements BroCellElement<Order> {
  @Input() row!: Order;
}
`},
    {file: 'custom-cell.ts', language: 'ts', code: `import {ChangeDetectionStrategy, Component, signal} from '@angular/core';

import {TableBroNg}                     from '@table-bro/angular';
import type {BroCol, BroConfig, BroRow} from '@table-bro/core';

interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
  paid: boolean;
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
    {title: 'Paid', name: 'paid', component: {selector: 'bro-cell-switch'}}
  ]);

  rows = signal<Order[]>([
    {id: 1, description: 'Ergonomic Steel Chair', price: 80, paid: true},
    {id: 2, description: 'Handcrafted Wooden Table', price: 57, paid: false},
    {id: 3, description: 'Sleek Granite Lamp', price: 13, paid: true}
  ]);

  conf = signal<BroConfig<Order>>({
    skin: 'mat'
  });
}
`},
    {file: 'app.config.ts', language: 'ts', code: `import {type ApplicationConfig, inject, Injector, provideAppInitializer} from '@angular/core';
import {createCustomElement}                                             from '@angular/elements';

import {provideTableBroMatSkin} from '@table-bro/angular-material';

import {BroCellSwitchComponent} from './bro-cell-switch.component';

export const appConfig: ApplicationConfig = {
  providers: [
    provideTableBroMatSkin(),
    // The cell is a Custom Element with the input row
    provideAppInitializer(() => customElements.define('bro-cell-switch', createCustomElement(BroCellSwitchComponent, {injector: inject(Injector)})))
  ]
};
`, bootstrap: `import {type ApplicationConfig, inject, Injector, provideAppInitializer} from '@angular/core';
import {createCustomElement}                                             from '@angular/elements';

import {BroCellSwitchComponent} from './bro-cell-switch.component';

export const appConfig: ApplicationConfig = {
  providers: [
    // The cell is a Custom Element with the input row
    provideAppInitializer(() => customElements.define('bro-cell-switch', createCustomElement(BroCellSwitchComponent, {injector: inject(Injector)})))
  ]
};
`}
  ],
  react: [
    {file: 'bro-cell-switch.tsx', language: 'tsx', code: `import Switch from '@mui/material/Switch';

import type {BroCellElement} from '@table-bro/core';
import {BroMuiElement} from '@table-bro/react-mui';

import type {Order} from './orders';

/** The element of the cell, to which the table gives the row and the column: BroMuiElement renders it in a React root with the theme of your application. */
class BroCellSwitch extends BroMuiElement implements BroCellElement<Order> {
  row!: Order;

  protected content() {
    return <Switch defaultChecked={this.row.paid} />;
  }
}

customElements.define('bro-cell-switch', BroCellSwitch);
`, bootstrap: `import {createRoot, type Root} from 'react-dom/client';

import type {BroCellElement} from '@table-bro/core';

import type {Order} from './orders';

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
    {file: 'orders.ts', language: 'ts', code: `import type {BroCol, BroConfig, BroRow} from '@table-bro/core';

import './bro-cell-switch';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
  paid: boolean;
}

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'},
  {title: 'Paid', name: 'paid', component: {selector: 'bro-cell-switch'}}
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80, paid: true},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57, paid: false},
  {id: 3, description: 'Sleek Granite Lamp', price: 13, paid: true}
];

export const conf: BroConfig<Order> = {
  skin: 'mui'
};
`}
  ],
  solid: [
    {file: 'bro-cell-switch.tsx', language: 'tsx', code: `import Switch from '@suid/material/Switch';

import type {BroCellElement} from '@table-bro/core';
import {BroSuidElement} from '@table-bro/solid-suid';

import type {Order} from './orders';

/** The element of the cell, to which the table gives the row and the column: BroSuidElement renders it in a Solid root with the theme of your application. */
class BroCellSwitch extends BroSuidElement implements BroCellElement<Order> {
  row!: Order;

  protected content() {
    return <Switch defaultChecked={this.row.paid} />;
  }
}

customElements.define('bro-cell-switch', BroCellSwitch);
`, bootstrap: `import {render} from 'solid-js/web';

import type {BroCellElement} from '@table-bro/core';

import type {Order} from './orders';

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
    {file: 'orders.ts', language: 'ts', code: `import type {BroCol, BroConfig, BroRow} from '@table-bro/core';

import './bro-cell-switch';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
  paid: boolean;
}

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'},
  {title: 'Paid', name: 'paid', component: {selector: 'bro-cell-switch'}}
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80, paid: true},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57, paid: false},
  {id: 3, description: 'Sleek Granite Lamp', price: 13, paid: true}
];

export const conf: BroConfig<Order> = {
  skin: 'suid'
};
`}
  ],
  svelte: [
    {file: 'bro-cell-switch.ts', language: 'ts', code: `import type {BroCellElement} from '@table-bro/core';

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
    {file: 'OrderSwitch.svelte', language: 'svelte', code: `<script lang="ts">
  import {Switch} from 'm3-svelte';

  import type {Order} from './orders';

  const {order}: {order: Order} = $props();
</script>

<label><Switch checked={order.paid} /></label>
`, bootstrap: `<script lang="ts">
  import type {Order} from './orders';

  const {order}: {order: Order} = $props();
</script>

<input type="checkbox" role="switch" checked={order.paid}>
`},
    {file: 'orders.ts', language: 'ts', code: `import type {BroCol, BroConfig, BroRow} from '@table-bro/core';

import './bro-cell-switch';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
  paid: boolean;
}

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'},
  {title: 'Paid', name: 'paid', component: {selector: 'bro-cell-switch'}}
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80, paid: true},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57, paid: false},
  {id: 3, description: 'Sleek Granite Lamp', price: 13, paid: true}
];

export const conf: BroConfig<Order> = {
  skin: 'm3-svelte'
};
`}
  ],
  vue: [
    {file: 'bro-cell-switch.ts', language: 'ts', code: `import type {BroCellElement} from '@table-bro/core';
import {BroVuetifyElement}   from '@table-bro/vue-vuetify';

import {h} from 'vue';

import type {Order} from './orders';
import OrderSwitch  from './OrderSwitch.vue';

/** The element of the cell, to which the table gives the row and the column: BroVuetifyElement renders it in a Vue root with the Vuetify of your application. */
class BroCellSwitch extends BroVuetifyElement implements BroCellElement<Order> {
  row!: Order;

  protected content() {
    return h(OrderSwitch, {order: this.row});
  }
}

customElements.define('bro-cell-switch', BroCellSwitch);
`, bootstrap: `import type {BroCellElement} from '@table-bro/core';

import {type App, createApp} from 'vue';

import type {Order} from './orders';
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
    {file: 'OrderSwitch.vue', language: 'vue', code: `<script setup lang="ts">
import {VSwitch} from 'vuetify/components/VSwitch';

import type {Order} from './orders';

const {order} = defineProps<{order: Order}>();
</script>

<template>
  <VSwitch :model-value="order.paid" density="compact" hide-details />
</template>
`, bootstrap: `<script setup lang="ts">
import type {Order} from './orders';

const {order} = defineProps<{order: Order}>();
</script>

<template>
  <input type="checkbox" role="switch" :checked="order.paid">
</template>
`},
    {file: 'orders.ts', language: 'ts', code: `import type {BroCol, BroConfig, BroRow} from '@table-bro/core';

import './bro-cell-switch';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
  paid: boolean;
}

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'},
  {title: 'Paid', name: 'paid', component: {selector: 'bro-cell-switch'}}
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80, paid: true},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57, paid: false},
  {id: 3, description: 'Sleek Granite Lamp', price: 13, paid: true}
];

export const conf: BroConfig<Order> = {
  skin: 'vuetify'
};
`}
  ],
  vanilla: [
    {file: 'bro-cell-switch.ts', language: 'ts', code: `import type {BroCellElement} from '@table-bro/core';

import type {Order} from './orders';

/** The element of the cell: the table gives it the row and the column. */
class BroCellSwitch extends HTMLElement implements BroCellElement<Order> {
  row!: Order;

  connectedCallback() {
    // A sort moves the cell with its row, so the element connects again: the switch renders once
    if (this.firstChild) {
      return;
    }

    const input = document.createElement('input');

    input.type = 'checkbox';
    input.role = 'switch';
    input.checked = this.row.paid;
    this.append(input);
  }
}

customElements.define('bro-cell-switch', BroCellSwitch);
`},
    {file: 'orders-table.ts', language: 'ts', code: `import {cols, conf, orders} from './orders';

const table = document.createElement('table-bro');

table.configure({cols, rows: orders, conf});
document.body.append(table);
`},
    {file: 'orders.ts', language: 'ts', code: `import type {BroCol, BroConfig, BroRow} from '@table-bro/core';

import './bro-cell-switch';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
  paid: boolean;
}

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'},
  {title: 'Paid', name: 'paid', component: {selector: 'bro-cell-switch'}}
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80, paid: true},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57, paid: false},
  {id: 3, description: 'Sleek Granite Lamp', price: 13, paid: true}
];

export const conf: BroConfig<Order> = {
  skin: 'bs'
};
`}
  ]
};
