// Written by npm run sync:docs-examples from samples/docs: change the files there
import type {BroDocExampleFiles} from '../examples.js';

/** The code of the example row-context-menu-server in each framework. */
export const rowContextMenuServerFiles: BroDocExampleFiles = {
  angular: [
    {file: 'row-context-menu_server.ts', language: 'ts', code: `import {ChangeDetectionStrategy, Component, signal, viewChild} from '@angular/core';

import {TableBroNg}                                        from '@table-bro/angular';
import type {BroActionDetail, BroCol, BroConfig, BroQuery} from '@table-bro/core';

import {deleteOrders, loadOrders, type Order, restoreOrders} from './api';

@Component({
  selector: 'app-orders',
  template: \`
    <table-bro-ng [cols]="cols()" [rows]="rows()" [conf]="conf()"
                  [total]="total()" [rowsToAppend]="rowsToAppend()"
                  [loading]="loading()" [failed]="failed()"
                  (query)="onQueryTable($event)"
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

  conf = signal<BroConfig<Order>>({
    skin: 'mat',
    toolbarTitle: 'Orders',
    server: true,
    pageSize: 5,
    rowSelection: true,
    rowContextMenu: {
      options: ({rows}) => [
        {value: 'orders-delete', title: rows.length > 1 ? \`Delete \${rows.length}\` : 'Delete', iconHTML: 'delete'}
      ]
    }
  });

  rows = signal<Order[] | undefined>(undefined);
  rowsToAppend = signal<Order[] | undefined>(undefined);
  total = signal<number>(0);
  loading = signal<boolean>(false);
  failed = signal<boolean>(false);

  private table = viewChild.required<TableBroNg<Order>>(TableBroNg);
  private lastQuery: BroQuery<Order> = {page: 1, pageSize: 5};
  private loadedQuery = '';
  /** The ids of the last deletion, for Undo. */
  private deleted: number[] = [];

  constructor() {
    this.onQueryTable(this.lastQuery);
  }

  // Output: the chosen item, with all the rows of the action, those of other pages too
  async onAction({action, data}: BroActionDetail<Order>) {
    if (action === 'orders-delete' && data?.rows) {
      this.deleted = data.rows.map(({id}) => id);

      // The rows stay selected under the progress until the server has deleted them
      this.loading.set(true);
      await deleteOrders(this.deleted);
      await this.reload();
      this.table().selectRows([]);
      this.table().showToast({text: \`\${this.deleted.length} deleted\`, action: {buttonTitle: 'Undo', eventType: 'orders-restore'}});
    } else if (action === 'orders-restore') {
      await restoreOrders(this.deleted);
      await this.reload();
    }
  }

  // Output: the table needs the rows of a page, a sort or a search
  async onQueryTable(query: BroQuery<Order>) {
    const queryKey = JSON.stringify([query.filter, query.sort]);

    this.lastQuery = query;
    this.loading.set(true);

    try {
      const {rows, total} = await loadOrders(query);

      if (query !== this.lastQuery) {
        return; // a newer query came while this one loaded
      }

      this.failed.set(false);
      this.total.set(total);

      // Other filters or another sort replace the rows, the next pages of the same query add to them
      if (queryKey !== this.loadedQuery) {
        this.loadedQuery = queryKey;
        this.rows.set(rows);
      } else {
        this.rowsToAppend.set(rows);
      }
    } catch {
      if (query === this.lastQuery) {
        this.failed.set(true);
      }
    } finally {
      if (query === this.lastQuery) {
        this.loading.set(false);
      }
    }
  }

  /** The first page again after a change on the server, with the same sort and search. */
  private reload(): Promise<void> {
    this.loadedQuery = '';

    return this.onQueryTable({...this.lastQuery, page: 1});
  }
}
`},
    {file: 'api.ts', language: 'ts', code: `import type {BroQuery, BroRow} from '@table-bro/core';

export interface Order extends BroRow {
  id: number; // the server mode needs it: the selection knows a row of a new answer by its id
  description: string;
  price: number;
}

// Your API
async function post<T>(action: string, body: unknown): Promise<T> {
  const response = await fetch(\`/api/orders/\${action}\`, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});

  if (!response.ok) {
    throw new Error(\`The server answered \${response.status}\`);
  }

  return response.json();
}

export const loadOrders = (query: BroQuery<Order>): Promise<{rows: Order[]; total: number}> => post('search', query);

export const deleteOrders = (ids: number[]): Promise<void> => post('delete', {ids});

export const restoreOrders = (ids: number[]): Promise<void> => post('restore', {ids});
`},
    {file: 'app.config.ts', language: 'ts', code: `import type {ApplicationConfig} from '@angular/core';

import {provideTableBroMatSkin, withRowContextMenu, withRowSelection} from '@table-bro/angular-material';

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

import {deleteOrders, restoreOrders} from './api';
import {cols, conf, type Order, type OrderAction} from './orders';
import {orderQueries} from './queries';

export function OrdersTable() {
  const table = useRef<TableBroHTMLElement>(null);

  useEffect(() => {
    const element = table.current!;
    let deleted: number[] = []; // the ids of the last deletion, for Undo
    const queries = orderQueries(() => element);

    // Output: the actions of the table and of your menu
    const onAction = async ({detail: {action, data}}: CustomEvent<BroActionDetail<Order, OrderAction>>) => {
      if (action === 'orders-delete' && data?.rows) {
        deleted = data.rows.map(({id}) => id);

        // The rows stay selected under the progress until the server has deleted them
        element.setState('refreshing');
        await deleteOrders(deleted);
        await queries.reload();
        element.selectRows([]);
        element.showToast({text: \`\${deleted.length} deleted\`, action: {buttonTitle: 'Undo', eventType: 'orders-restore'}});
      } else if (action === 'orders-restore') {
        await restoreOrders(deleted);
        await queries.reload();
      } else if (action === 'bro-filters-server-loaded') {
        queries.load(data);
      }
    };

    // The table renders after the effects of React, which render the elements of the skin
    queueMicrotask(() => {
      element.configure({cols, conf});
      queries.load();
    });
    element.addEventListener('bro-action', onAction);

    return () => element.removeEventListener('bro-action', onAction);
  }, []);

  return <table-bro ref={table}></table-bro>;
}
`},
    {file: 'orders.ts', language: 'ts', code: `import type {BroCol, BroConfig, BroRow} from '@table-bro/core';

export interface Order extends BroRow {
  id: number; // the server mode needs it: the table knows a row of a new answer by its id
  description: string;
  price: number;
}

/** The actions of your buttons and menus. */
export type OrderAction = 'orders-delete' | 'orders-restore';

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'}
];

// Input: the checkboxes, and the menu for one row or for all the selected ones
export const conf: BroConfig<Order> = {
  skin: 'mui',
  toolbarTitle: 'Orders',
  server: true,
  pageSize: 5,
  rowSelection: true,
  rowContextMenu: {
    options: ({rows}) => [
      {value: 'orders-delete', title: rows.length > 1 ? \`Delete \${rows.length}\` : 'Delete', iconHTML: 'delete'}
    ]
  }
};
`},
    {file: 'queries.ts', language: 'ts', code: `import type {BroQuery, TableBroHTMLElement} from '@table-bro/core';

import {loadOrders} from './api';
import type {Order} from './orders';

/** Gives the table the rows of its queries: a page, a sort or a search. */
export function orderQueries(table: () => TableBroHTMLElement) {
  let lastQuery: BroQuery<Order> = {page: 1, pageSize: 5};
  let loadedQuery = '';

  async function load(query: BroQuery<Order> = lastQuery, replace = false) {
    const queryKey = JSON.stringify([query.filter, query.sort]);

    lastQuery = query;
    table().setState(loadedQuery ? 'refreshing' : 'loading');

    try {
      const {rows, total} = await loadOrders(query);

      if (query !== lastQuery) {
        return; // a newer query came while this one loaded
      }

      // Other filters or another sort replace the rows, the next pages of the same query add to them
      if (replace || queryKey !== loadedQuery) {
        loadedQuery = queryKey;
        table().replaceRows(rows, {total});
      } else {
        table().appendRows(rows, {total});
      }

      table().setState('idle');
    } catch {
      if (query === lastQuery) {
        table().setState('fail');
      }
    }
  }

  return {
    load,
    /** The first page again after a change on the server, with the same sort and search. */
    reload: () => load({...lastQuery, page: 1}, true)
  };
}
`},
    {file: 'api.ts', language: 'ts', code: `import type {BroQuery} from '@table-bro/core';

import type {Order} from './orders';

// Your API
async function post<T>(action: string, body: unknown): Promise<T> {
  const response = await fetch(\`/api/orders/\${action}\`, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});

  if (!response.ok) {
    throw new Error(\`The server answered \${response.status}\`);
  }

  return response.json();
}

export const loadOrders = (query: BroQuery<Order>): Promise<{rows: Order[]; total: number}> => post('search', query);

export const deleteOrders = (ids: number[]): Promise<void> => post('delete', {ids});

export const restoreOrders = (ids: number[]): Promise<void> => post('restore', {ids});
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

import {deleteOrders, restoreOrders} from './api';
import {cols, conf, type Order, type OrderAction} from './orders';
import {orderQueries} from './queries';

export function OrdersTable() {
  let table!: TableBroHTMLElement;
  let deleted: number[] = []; // the ids of the last deletion, for Undo
  const queries = orderQueries(() => table);

  onMount(() => {
    table.configure({cols, conf});
    table.addEventListener('bro-action', onAction);
    queries.load();
  });

  // Output: the actions of the table and of your menu
  async function onAction({detail: {action, data}}: CustomEvent<BroActionDetail<Order, OrderAction>>) {
    if (action === 'orders-delete' && data?.rows) {
      deleted = data.rows.map(({id}) => id);

      // The rows stay selected under the progress until the server has deleted them
      table.setState('refreshing');
      await deleteOrders(deleted);
      await queries.reload();
      table.selectRows([]);
      table.showToast({text: \`\${deleted.length} deleted\`, action: {buttonTitle: 'Undo', eventType: 'orders-restore'}});
    } else if (action === 'orders-restore') {
      await restoreOrders(deleted);
      await queries.reload();
    } else if (action === 'bro-filters-server-loaded') {
      queries.load(data);
    }
  }

  return <table-bro ref={table}></table-bro>;
}
`},
    {file: 'orders.ts', language: 'ts', code: `import type {BroCol, BroConfig, BroRow} from '@table-bro/core';

export interface Order extends BroRow {
  id: number; // the server mode needs it: the table knows a row of a new answer by its id
  description: string;
  price: number;
}

/** The actions of your buttons and menus. */
export type OrderAction = 'orders-delete' | 'orders-restore';

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'}
];

// Input: the checkboxes, and the menu for one row or for all the selected ones
export const conf: BroConfig<Order> = {
  skin: 'suid',
  toolbarTitle: 'Orders',
  server: true,
  pageSize: 5,
  rowSelection: true,
  rowContextMenu: {
    options: ({rows}) => [
      {value: 'orders-delete', title: rows.length > 1 ? \`Delete \${rows.length}\` : 'Delete', iconHTML: 'delete'}
    ]
  }
};
`},
    {file: 'queries.ts', language: 'ts', code: `import type {BroQuery, TableBroHTMLElement} from '@table-bro/core';

import {loadOrders} from './api';
import type {Order} from './orders';

/** Gives the table the rows of its queries: a page, a sort or a search. */
export function orderQueries(table: () => TableBroHTMLElement) {
  let lastQuery: BroQuery<Order> = {page: 1, pageSize: 5};
  let loadedQuery = '';

  async function load(query: BroQuery<Order> = lastQuery, replace = false) {
    const queryKey = JSON.stringify([query.filter, query.sort]);

    lastQuery = query;
    table().setState(loadedQuery ? 'refreshing' : 'loading');

    try {
      const {rows, total} = await loadOrders(query);

      if (query !== lastQuery) {
        return; // a newer query came while this one loaded
      }

      // Other filters or another sort replace the rows, the next pages of the same query add to them
      if (replace || queryKey !== loadedQuery) {
        loadedQuery = queryKey;
        table().replaceRows(rows, {total});
      } else {
        table().appendRows(rows, {total});
      }

      table().setState('idle');
    } catch {
      if (query === lastQuery) {
        table().setState('fail');
      }
    }
  }

  return {
    load,
    /** The first page again after a change on the server, with the same sort and search. */
    reload: () => load({...lastQuery, page: 1}, true)
  };
}
`},
    {file: 'api.ts', language: 'ts', code: `import type {BroQuery} from '@table-bro/core';

import type {Order} from './orders';

// Your API
async function post<T>(action: string, body: unknown): Promise<T> {
  const response = await fetch(\`/api/orders/\${action}\`, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});

  if (!response.ok) {
    throw new Error(\`The server answered \${response.status}\`);
  }

  return response.json();
}

export const loadOrders = (query: BroQuery<Order>): Promise<{rows: Order[]; total: number}> => post('search', query);

export const deleteOrders = (ids: number[]): Promise<void> => post('delete', {ids});

export const restoreOrders = (ids: number[]): Promise<void> => post('restore', {ids});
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

  import {deleteOrders, restoreOrders} from './api';
  import {cols, conf, type Order, type OrderAction} from './orders';
  import {orderQueries} from './queries';

  let table: TableBroHTMLElement;
  let deleted: number[] = []; // the ids of the last deletion, for Undo
  const queries = orderQueries(() => table);

  onMount(() => {
    table.configure({cols, conf});
    queries.load();
  });

  // Output: the actions of the table and of your menu
  async function onAction({detail: {action, data}}: CustomEvent<BroActionDetail<Order, OrderAction>>) {
    if (action === 'orders-delete' && data?.rows) {
      deleted = data.rows.map(({id}) => id);

      // The rows stay selected under the progress until the server has deleted them
      table.setState('refreshing');
      await deleteOrders(deleted);
      await queries.reload();
      table.selectRows([]);
      table.showToast({text: \`\${deleted.length} deleted\`, action: {buttonTitle: 'Undo', eventType: 'orders-restore'}});
    } else if (action === 'orders-restore') {
      await restoreOrders(deleted);
      await queries.reload();
    } else if (action === 'bro-filters-server-loaded') {
      queries.load(data);
    }
  }
</script>

<table-bro bind:this={table} onbro-action={onAction}></table-bro>
`},
    {file: 'orders.ts', language: 'ts', code: `import type {BroCol, BroConfig, BroRow} from '@table-bro/core';

export interface Order extends BroRow {
  id: number; // the server mode needs it: the table knows a row of a new answer by its id
  description: string;
  price: number;
}

/** The actions of your buttons and menus. */
export type OrderAction = 'orders-delete' | 'orders-restore';

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'}
];

// Input: the checkboxes, and the menu for one row or for all the selected ones
export const conf: BroConfig<Order> = {
  skin: 'm3-svelte',
  toolbarTitle: 'Orders',
  server: true,
  pageSize: 5,
  rowSelection: true,
  rowContextMenu: {
    options: ({rows}) => [
      {value: 'orders-delete', title: rows.length > 1 ? \`Delete \${rows.length}\` : 'Delete', iconHTML: 'delete'}
    ]
  }
};
`},
    {file: 'queries.ts', language: 'ts', code: `import type {BroQuery, TableBroHTMLElement} from '@table-bro/core';

import {loadOrders} from './api';
import type {Order} from './orders';

/** Gives the table the rows of its queries: a page, a sort or a search. */
export function orderQueries(table: () => TableBroHTMLElement) {
  let lastQuery: BroQuery<Order> = {page: 1, pageSize: 5};
  let loadedQuery = '';

  async function load(query: BroQuery<Order> = lastQuery, replace = false) {
    const queryKey = JSON.stringify([query.filter, query.sort]);

    lastQuery = query;
    table().setState(loadedQuery ? 'refreshing' : 'loading');

    try {
      const {rows, total} = await loadOrders(query);

      if (query !== lastQuery) {
        return; // a newer query came while this one loaded
      }

      // Other filters or another sort replace the rows, the next pages of the same query add to them
      if (replace || queryKey !== loadedQuery) {
        loadedQuery = queryKey;
        table().replaceRows(rows, {total});
      } else {
        table().appendRows(rows, {total});
      }

      table().setState('idle');
    } catch {
      if (query === lastQuery) {
        table().setState('fail');
      }
    }
  }

  return {
    load,
    /** The first page again after a change on the server, with the same sort and search. */
    reload: () => load({...lastQuery, page: 1}, true)
  };
}
`},
    {file: 'api.ts', language: 'ts', code: `import type {BroQuery} from '@table-bro/core';

import type {Order} from './orders';

// Your API
async function post<T>(action: string, body: unknown): Promise<T> {
  const response = await fetch(\`/api/orders/\${action}\`, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});

  if (!response.ok) {
    throw new Error(\`The server answered \${response.status}\`);
  }

  return response.json();
}

export const loadOrders = (query: BroQuery<Order>): Promise<{rows: Order[]; total: number}> => post('search', query);

export const deleteOrders = (ids: number[]): Promise<void> => post('delete', {ids});

export const restoreOrders = (ids: number[]): Promise<void> => post('restore', {ids});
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

import {deleteOrders, restoreOrders} from './api';
import {cols, conf, type Order, type OrderAction} from './orders';
import {orderQueries} from './queries';

const table = useTemplateRef<TableBroHTMLElement>('table');
let deleted: number[] = []; // the ids of the last deletion, for Undo
const queries = orderQueries(() => table.value!);

onMounted(() => {
  table.value!.configure({cols, conf});
  queries.load();
});

// Output: the actions of the table and of your menu
async function onAction({detail: {action, data}}: CustomEvent<BroActionDetail<Order, OrderAction>>) {
  if (action === 'orders-delete' && data?.rows) {
    deleted = data.rows.map(({id}) => id);

    // The rows stay selected under the progress until the server has deleted them
    table.value!.setState('refreshing');
    await deleteOrders(deleted);
    await queries.reload();
    table.value!.selectRows([]);
    table.value!.showToast({text: \`\${deleted.length} deleted\`, action: {buttonTitle: 'Undo', eventType: 'orders-restore'}});
  } else if (action === 'orders-restore') {
    await restoreOrders(deleted);
    await queries.reload();
  } else if (action === 'bro-filters-server-loaded') {
    queries.load(data);
  }
}
</script>

<template>
  <table-bro ref="table" @bro-action="onAction"></table-bro>
</template>
`},
    {file: 'orders.ts', language: 'ts', code: `import type {BroCol, BroConfig, BroRow} from '@table-bro/core';

export interface Order extends BroRow {
  id: number; // the server mode needs it: the table knows a row of a new answer by its id
  description: string;
  price: number;
}

/** The actions of your buttons and menus. */
export type OrderAction = 'orders-delete' | 'orders-restore';

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'}
];

// Input: the checkboxes, and the menu for one row or for all the selected ones
export const conf: BroConfig<Order> = {
  skin: 'vuetify',
  toolbarTitle: 'Orders',
  server: true,
  pageSize: 5,
  rowSelection: true,
  rowContextMenu: {
    options: ({rows}) => [
      {value: 'orders-delete', title: rows.length > 1 ? \`Delete \${rows.length}\` : 'Delete', iconHTML: 'delete'}
    ]
  }
};
`},
    {file: 'queries.ts', language: 'ts', code: `import type {BroQuery, TableBroHTMLElement} from '@table-bro/core';

import {loadOrders} from './api';
import type {Order} from './orders';

/** Gives the table the rows of its queries: a page, a sort or a search. */
export function orderQueries(table: () => TableBroHTMLElement) {
  let lastQuery: BroQuery<Order> = {page: 1, pageSize: 5};
  let loadedQuery = '';

  async function load(query: BroQuery<Order> = lastQuery, replace = false) {
    const queryKey = JSON.stringify([query.filter, query.sort]);

    lastQuery = query;
    table().setState(loadedQuery ? 'refreshing' : 'loading');

    try {
      const {rows, total} = await loadOrders(query);

      if (query !== lastQuery) {
        return; // a newer query came while this one loaded
      }

      // Other filters or another sort replace the rows, the next pages of the same query add to them
      if (replace || queryKey !== loadedQuery) {
        loadedQuery = queryKey;
        table().replaceRows(rows, {total});
      } else {
        table().appendRows(rows, {total});
      }

      table().setState('idle');
    } catch {
      if (query === lastQuery) {
        table().setState('fail');
      }
    }
  }

  return {
    load,
    /** The first page again after a change on the server, with the same sort and search. */
    reload: () => load({...lastQuery, page: 1}, true)
  };
}
`},
    {file: 'api.ts', language: 'ts', code: `import type {BroQuery} from '@table-bro/core';

import type {Order} from './orders';

// Your API
async function post<T>(action: string, body: unknown): Promise<T> {
  const response = await fetch(\`/api/orders/\${action}\`, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});

  if (!response.ok) {
    throw new Error(\`The server answered \${response.status}\`);
  }

  return response.json();
}

export const loadOrders = (query: BroQuery<Order>): Promise<{rows: Order[]; total: number}> => post('search', query);

export const deleteOrders = (ids: number[]): Promise<void> => post('delete', {ids});

export const restoreOrders = (ids: number[]): Promise<void> => post('restore', {ids});
`},
    {file: 'skin.ts', language: 'ts', code: `// Once in the application, before its first table
import {withRowContextMenu, withRowSelection} from '@table-bro/vue-vuetify';

withRowContextMenu();
withRowSelection();
`}
  ],
  vanilla: [
    {file: 'orders-table.ts', language: 'ts', code: `import type {BroActionDetail} from '@table-bro/core';

import {deleteOrders, restoreOrders}              from './api';
import {cols, conf, type Order, type OrderAction} from './orders';
import {orderQueries}                             from './queries';

const table = document.createElement('table-bro');
let deleted: number[] = []; // the ids of the last deletion, for Undo
const queries = orderQueries(() => table);

table.configure({cols, conf});
table.addEventListener('bro-action', onAction);
document.body.append(table);
queries.load();

// Output: the actions of the table and of your menu
async function onAction({detail: {action, data}}: CustomEvent<BroActionDetail<Order, OrderAction>>) {
  if (action === 'orders-delete' && data?.rows) {
    deleted = data.rows.map(({id}) => id);

    // The rows stay selected under the progress until the server has deleted them
    table.setState('refreshing');
    await deleteOrders(deleted);
    await queries.reload();
    table.selectRows([]);
    table.showToast({text: \`\${deleted.length} deleted\`, action: {buttonTitle: 'Undo', eventType: 'orders-restore'}});
  } else if (action === 'orders-restore') {
    await restoreOrders(deleted);
    await queries.reload();
  } else if (action === 'bro-filters-server-loaded') {
    queries.load(data);
  }
}
`},
    {file: 'orders.ts', language: 'ts', code: `import type {BroCol, BroConfig, BroRow} from '@table-bro/core';

export interface Order extends BroRow {
  id: number; // the server mode needs it: the table knows a row of a new answer by its id
  description: string;
  price: number;
}

/** The actions of your buttons and menus. */
export type OrderAction = 'orders-delete' | 'orders-restore';

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'}
];

// Input: the checkboxes, and the menu for one row or for all the selected ones
export const conf: BroConfig<Order> = {
  skin: 'bs',
  toolbarTitle: 'Orders',
  server: true,
  pageSize: 5,
  rowSelection: true,
  rowContextMenu: {
    options: ({rows}) => [
      {value: 'orders-delete', title: rows.length > 1 ? \`Delete \${rows.length}\` : 'Delete'}
    ]
  }
};
`},
    {file: 'queries.ts', language: 'ts', code: `import type {BroQuery, TableBroHTMLElement} from '@table-bro/core';

import {loadOrders} from './api';
import type {Order} from './orders';

/** Gives the table the rows of its queries: a page, a sort or a search. */
export function orderQueries(table: () => TableBroHTMLElement) {
  let lastQuery: BroQuery<Order> = {page: 1, pageSize: 5};
  let loadedQuery = '';

  async function load(query: BroQuery<Order> = lastQuery, replace = false) {
    const queryKey = JSON.stringify([query.filter, query.sort]);

    lastQuery = query;
    table().setState(loadedQuery ? 'refreshing' : 'loading');

    try {
      const {rows, total} = await loadOrders(query);

      if (query !== lastQuery) {
        return; // a newer query came while this one loaded
      }

      // Other filters or another sort replace the rows, the next pages of the same query add to them
      if (replace || queryKey !== loadedQuery) {
        loadedQuery = queryKey;
        table().replaceRows(rows, {total});
      } else {
        table().appendRows(rows, {total});
      }

      table().setState('idle');
    } catch {
      if (query === lastQuery) {
        table().setState('fail');
      }
    }
  }

  return {
    load,
    /** The first page again after a change on the server, with the same sort and search. */
    reload: () => load({...lastQuery, page: 1}, true)
  };
}
`},
    {file: 'api.ts', language: 'ts', code: `import type {BroQuery} from '@table-bro/core';

import type {Order} from './orders';

// Your API
async function post<T>(action: string, body: unknown): Promise<T> {
  const response = await fetch(\`/api/orders/\${action}\`, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});

  if (!response.ok) {
    throw new Error(\`The server answered \${response.status}\`);
  }

  return response.json();
}

export const loadOrders = (query: BroQuery<Order>): Promise<{rows: Order[]; total: number}> => post('search', query);

export const deleteOrders = (ids: number[]): Promise<void> => post('delete', {ids});

export const restoreOrders = (ids: number[]): Promise<void> => post('restore', {ids});
`},
    {file: 'skin.ts', language: 'ts', code: `// Once in the application, before its first table
import {withRowContextMenu, withRowSelection} from '@table-bro/bootstrap';

withRowContextMenu();
withRowSelection();
`}
  ]
};
