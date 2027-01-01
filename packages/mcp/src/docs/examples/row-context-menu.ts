// Written by npm run sync:docs-examples from samples/docs: change the files there
import type {BroDocExampleFiles} from '../examples.js';

/** The code of the example row-context-menu in each framework. */
export const rowContextMenuFiles: BroDocExampleFiles = {
  angular: [
    {file: 'row-context-menu.ts', language: 'ts', code: `import {ChangeDetectionStrategy, Component, signal} from '@angular/core';

import {TableBroNg}                                      from '@table-bro/angular';
import type {BroActionDetail, BroCol, BroConfig, BroRow} from '@table-bro/core';

interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

@Component({
  selector: 'app-orders',
  template: \`
    <table-bro-ng [cols]="cols()" [rows]="rows()" [conf]="conf()"
                  (action)="onAction($event)"></table-bro-ng>\`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TableBroNg
  ]
})
export class OrdersComponent {
  cols = signal<BroCol<Order>[]>([
    {title: 'Description', name: 'description'},
    {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'}
  ]);

  rows = signal<Order[]>([
    {id: 1, description: 'Ergonomic Steel Chair', price: 80},
    {id: 2, description: 'Handcrafted Wooden Table', price: 57},
    {id: 3, description: 'Sleek Granite Lamp', price: 13}
  ]);

  // Input: the items of the menu, for one row or for all the selected ones
  conf = signal<BroConfig<Order>>({
    skin: 'mat',
    toolbarTitle: 'Orders',
    rowSelection: true,
    rowContextMenu: {
      options: ({rows}) => [
        {value: 'orders-copy', title: 'Copy description', iconHTML: 'content_copy', disabled: rows.length > 1},
        {divider: true},
        {value: 'orders-delete', title: rows.length > 1 ? \`Delete \${rows.length}\` : 'Delete', iconHTML: 'delete'}
      ]
    }
  });

  // Output: the chosen item, with the row of the click and all the rows of the action
  onAction({action, data}: BroActionDetail<Order>) {
    if (action === 'orders-copy' && data) {
      navigator.clipboard.writeText(data.row.description);
    } else if (action === 'orders-delete' && data?.rows) {
      const deleted = new Set(data.rows.map(({id}) => id));

      this.rows.update(rows => rows.filter(({id}) => !deleted.has(id)));
    }
  }
}
`},
    {file: 'app.config.ts', language: 'ts', code: `import type {ApplicationConfig} from '@angular/core';

import {provideTableBroMatSkin, withRowContextMenu, withRowSelection} from '@table-bro/angular-material';

// The menu works without withRowSelection() too: then it is always for one row
export const appConfig: ApplicationConfig = {
  providers: [
    provideTableBroMatSkin(withRowContextMenu(), withRowSelection())
  ]
};
`}
  ],
  react: [
    {file: 'OrdersTable.tsx', language: 'tsx', code: `import {useEffect, useRef} from 'react';

import type {BroActionDetail, TableBroHTMLElement} from '@table-bro/core';

import {cols, conf, type Order, type OrderAction, orders} from './orders';

export function OrdersTable() {
  const table = useRef<TableBroHTMLElement>(null);

  useEffect(() => {
    const element = table.current!;
    let rows = orders;

    // Output: the actions of the table and of your menu
    const onAction = ({detail: {action, data}}: CustomEvent<BroActionDetail<Order, OrderAction>>) => {
      if (action === 'orders-copy' && data) {
        navigator.clipboard.writeText(data.row.description);
      } else if (action === 'orders-delete' && data?.rows) {
        const deleted = new Set(data.rows.map(({id}) => id));

        rows = rows.filter(({id}) => !deleted.has(id));
        element.replaceRows(rows);
      }
    };

    // The table renders after the effects of React, which render the elements of the skin
    queueMicrotask(() => element.configure({cols, rows, conf}));
    element.addEventListener('bro-action', onAction);

    return () => element.removeEventListener('bro-action', onAction);
  }, []);

  return <table-bro ref={table}></table-bro>;
}
`},
    {file: 'orders.ts', language: 'ts', code: `import type {BroCol, BroConfig, BroRow} from '@table-bro/core';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

/** The actions of your buttons and menus. */
export type OrderAction = 'orders-copy' | 'orders-delete';

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'}
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57},
  {id: 3, description: 'Sleek Granite Lamp', price: 13}
];

// Input: the items of the menu, for one row or for all the selected ones
export const conf: BroConfig<Order> = {
  skin: 'mui',
  toolbarTitle: 'Orders',
  rowSelection: true,
  rowContextMenu: {
    options: ({rows}) => [
      {value: 'orders-copy', title: 'Copy description', iconHTML: 'content_copy', disabled: rows.length > 1},
      {divider: true},
      {value: 'orders-delete', title: rows.length > 1 ? \`Delete \${rows.length}\` : 'Delete', iconHTML: 'delete'}
    ]
  }
};
`},
    {file: 'skin.ts', language: 'ts', code: `// Once in the application, before its first table
import {withRowContextMenu, withRowSelection} from '@table-bro/react-mui';

withRowContextMenu();
withRowSelection();
`}
  ],
  solid: [
    {file: 'OrdersTable.tsx', language: 'tsx', code: `import {onMount} from 'solid-js';

import type {BroActionDetail, TableBroHTMLElement} from '@table-bro/core';

import {cols, conf, type Order, type OrderAction, orders} from './orders';

export function OrdersTable() {
  let table!: TableBroHTMLElement;
  let rows = orders;

  onMount(() => {
    table.configure({cols, rows, conf});
    table.addEventListener('bro-action', onAction);
  });

  // Output: the actions of the table and of your menu
  function onAction({detail: {action, data}}: CustomEvent<BroActionDetail<Order, OrderAction>>) {
    if (action === 'orders-copy' && data) {
      navigator.clipboard.writeText(data.row.description);
    } else if (action === 'orders-delete' && data?.rows) {
      const deleted = new Set(data.rows.map(({id}) => id));

      rows = rows.filter(({id}) => !deleted.has(id));
      table.replaceRows(rows);
    }
  }

  return <table-bro ref={table}></table-bro>;
}
`},
    {file: 'orders.ts', language: 'ts', code: `import type {BroCol, BroConfig, BroRow} from '@table-bro/core';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

/** The actions of your buttons and menus. */
export type OrderAction = 'orders-copy' | 'orders-delete';

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'}
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57},
  {id: 3, description: 'Sleek Granite Lamp', price: 13}
];

// Input: the items of the menu, for one row or for all the selected ones
export const conf: BroConfig<Order> = {
  skin: 'suid',
  toolbarTitle: 'Orders',
  rowSelection: true,
  rowContextMenu: {
    options: ({rows}) => [
      {value: 'orders-copy', title: 'Copy description', iconHTML: 'content_copy', disabled: rows.length > 1},
      {divider: true},
      {value: 'orders-delete', title: rows.length > 1 ? \`Delete \${rows.length}\` : 'Delete', iconHTML: 'delete'}
    ]
  }
};
`},
    {file: 'skin.ts', language: 'ts', code: `// Once in the application, before its first table
import {withRowContextMenu, withRowSelection} from '@table-bro/solid-suid';

withRowContextMenu();
withRowSelection();
`}
  ],
  svelte: [
    {file: 'OrdersTable.svelte', language: 'svelte', code: `<script lang="ts">
  import {onMount} from 'svelte';

  import type {BroActionDetail, TableBroHTMLElement} from '@table-bro/core';

  import {cols, conf, type Order, type OrderAction, orders} from './orders';

  let table: TableBroHTMLElement;
  let rows = orders;

  onMount(() => table.configure({cols, rows, conf}));

  // Output: the actions of the table and of your menu
  function onAction({detail: {action, data}}: CustomEvent<BroActionDetail<Order, OrderAction>>) {
    if (action === 'orders-copy' && data) {
      navigator.clipboard.writeText(data.row.description);
    } else if (action === 'orders-delete' && data?.rows) {
      const deleted = new Set(data.rows.map(({id}) => id));

      rows = rows.filter(({id}) => !deleted.has(id));
      table.replaceRows(rows);
    }
  }
</script>

<table-bro bind:this={table} onbro-action={onAction}></table-bro>
`},
    {file: 'orders.ts', language: 'ts', code: `import type {BroCol, BroConfig, BroRow} from '@table-bro/core';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

/** The actions of your buttons and menus. */
export type OrderAction = 'orders-copy' | 'orders-delete';

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'}
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57},
  {id: 3, description: 'Sleek Granite Lamp', price: 13}
];

// Input: the items of the menu, for one row or for all the selected ones
export const conf: BroConfig<Order> = {
  skin: 'm3-svelte',
  toolbarTitle: 'Orders',
  rowSelection: true,
  rowContextMenu: {
    options: ({rows}) => [
      {value: 'orders-copy', title: 'Copy description', iconHTML: 'content_copy', disabled: rows.length > 1},
      {divider: true},
      {value: 'orders-delete', title: rows.length > 1 ? \`Delete \${rows.length}\` : 'Delete', iconHTML: 'delete'}
    ]
  }
};
`},
    {file: 'skin.ts', language: 'ts', code: `// Once in the application, before its first table
import {withRowContextMenu, withRowSelection} from '@table-bro/svelte-m3';

withRowContextMenu();
withRowSelection();
`}
  ],
  vue: [
    {file: 'OrdersTable.vue', language: 'vue', code: `<script setup lang="ts">
import {onMounted, useTemplateRef} from 'vue';

import type {BroActionDetail, TableBroHTMLElement} from '@table-bro/core';

import {cols, conf, type Order, type OrderAction, orders} from './orders';

const table = useTemplateRef<TableBroHTMLElement>('table');
let rows = orders;

onMounted(() => table.value!.configure({cols, rows, conf}));

// Output: the actions of the table and of your menu
function onAction({detail: {action, data}}: CustomEvent<BroActionDetail<Order, OrderAction>>) {
  if (action === 'orders-copy' && data) {
    navigator.clipboard.writeText(data.row.description);
  } else if (action === 'orders-delete' && data?.rows) {
    const deleted = new Set(data.rows.map(({id}) => id));

    rows = rows.filter(({id}) => !deleted.has(id));
    table.value!.replaceRows(rows);
  }
}
</script>

<template>
  <table-bro ref="table" @bro-action="onAction"></table-bro>
</template>
`},
    {file: 'orders.ts', language: 'ts', code: `import type {BroCol, BroConfig, BroRow} from '@table-bro/core';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

/** The actions of your buttons and menus. */
export type OrderAction = 'orders-copy' | 'orders-delete';

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'}
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57},
  {id: 3, description: 'Sleek Granite Lamp', price: 13}
];

// Input: the items of the menu, for one row or for all the selected ones
export const conf: BroConfig<Order> = {
  skin: 'vuetify',
  toolbarTitle: 'Orders',
  rowSelection: true,
  rowContextMenu: {
    options: ({rows}) => [
      {value: 'orders-copy', title: 'Copy description', iconHTML: 'content_copy', disabled: rows.length > 1},
      {divider: true},
      {value: 'orders-delete', title: rows.length > 1 ? \`Delete \${rows.length}\` : 'Delete', iconHTML: 'delete'}
    ]
  }
};
`},
    {file: 'skin.ts', language: 'ts', code: `// Once in the application, before its first table
import {withRowContextMenu, withRowSelection} from '@table-bro/vue-vuetify';

withRowContextMenu();
withRowSelection();
`}
  ],
  vanilla: [
    {file: 'orders-table.ts', language: 'ts', code: `import type {BroActionDetail} from '@table-bro/core';

import {cols, conf, type Order, type OrderAction, orders} from './orders';

const table = document.createElement('table-bro');
let rows = orders;

table.configure({cols, rows, conf});
table.addEventListener('bro-action', onAction);
document.body.append(table);

// Output: the actions of the table and of your menu
function onAction({detail: {action, data}}: CustomEvent<BroActionDetail<Order, OrderAction>>) {
  if (action === 'orders-copy' && data) {
    navigator.clipboard.writeText(data.row.description);
  } else if (action === 'orders-delete' && data?.rows) {
    const deleted = new Set(data.rows.map(({id}) => id));

    rows = rows.filter(({id}) => !deleted.has(id));
    table.replaceRows(rows);
  }
}
`},
    {file: 'orders.ts', language: 'ts', code: `import type {BroCol, BroConfig, BroRow} from '@table-bro/core';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

/** The actions of your buttons and menus. */
export type OrderAction = 'orders-copy' | 'orders-delete';

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'}
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57},
  {id: 3, description: 'Sleek Granite Lamp', price: 13}
];

// Input: the items of the menu, for one row or for all the selected ones
export const conf: BroConfig<Order> = {
  skin: 'bs',
  toolbarTitle: 'Orders',
  rowSelection: true,
  rowContextMenu: {
    options: ({rows}) => [
      {value: 'orders-copy', title: 'Copy description', disabled: rows.length > 1},
      {divider: true},
      {value: 'orders-delete', title: rows.length > 1 ? \`Delete \${rows.length}\` : 'Delete'}
    ]
  }
};
`},
    {file: 'skin.ts', language: 'ts', code: `// Once in the application, before its first table
import {withRowContextMenu, withRowSelection} from '@table-bro/bootstrap';

withRowContextMenu();
withRowSelection();
`}
  ]
};
