// Written by npm run sync:docs-examples from samples/docs: change the files there
import type {BroDocExampleFiles} from '../examples.js';

/** The code of the example custom-user-filters in each framework. */
export const customUserFiltersFiles: BroDocExampleFiles = {
  angular: [
    {file: 'custom-user-filters.ts', language: 'ts', code: `import {ChangeDetectionStrategy, Component, signal} from '@angular/core';

import {MatSlideToggle, type MatSlideToggleChange}  from '@angular/material/slide-toggle';
import {TableBroNg}                                 from '@table-bro/angular';
import type {BroCol, BroConfig, BroFilters, BroRow} from '@table-bro/core';

interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

/** Your filters, next to the search of the table. */
type OrderFilters = BroFilters<Order, {
  price50Plus?: boolean;
}>;

@Component({
  selector: 'app-orders',
  template: \`
    <mat-slide-toggle (change)="onPrice50Plus($event)">Price $50+</mat-slide-toggle>

    <table-bro-ng [cols]="cols()" [rows]="rows()" [conf]="conf()"
                  [filter]="filter()"></table-bro-ng>\`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatSlideToggle,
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

  conf = signal<BroConfig<Order>>({
    skin: 'mat',
    toolbarTitle: 'Orders',
    // Your rule for the rows by your filters
    filtersTransform: (rows: Order[], filters: OrderFilters) => rows.filter(row => !filters.price50Plus || row.price >= 50)
  });

  filter = signal<OrderFilters | undefined>(undefined);

  // The input gives your filters to the table
  onPrice50Plus({checked}: MatSlideToggleChange) {
    this.filter.set({price50Plus: checked});
  }
}
`, bootstrap: `import {ChangeDetectionStrategy, Component, signal} from '@angular/core';

import {TableBroNg}                                 from '@table-bro/angular';
import type {BroCol, BroConfig, BroFilters, BroRow} from '@table-bro/core';

interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

/** Your filters, next to the search of the table. */
type OrderFilters = BroFilters<Order, {
  price50Plus?: boolean;
}>;

@Component({
  selector: 'app-orders',
  template: \`
    <label><input #price50Plus type="checkbox" role="switch" (change)="onPrice50Plus(price50Plus.checked)"> Price $50+</label>

    <table-bro-ng [cols]="cols()" [rows]="rows()" [conf]="conf()"
                  [filter]="filter()"></table-bro-ng>\`,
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

  conf = signal<BroConfig<Order>>({
    skin: 'bs',
    toolbarTitle: 'Orders',
    // Your rule for the rows by your filters
    filtersTransform: (rows: Order[], filters: OrderFilters) => rows.filter(row => !filters.price50Plus || row.price >= 50)
  });

  filter = signal<OrderFilters | undefined>(undefined);

  // The input gives your filters to the table
  onPrice50Plus(price50Plus: boolean) {
    this.filter.set({price50Plus});
  }
}
`},
    {file: 'app.config.ts', language: 'ts', code: `import type {ApplicationConfig} from '@angular/core';

import {provideTableBroMatSkin} from '@table-bro/angular-material';

export const appConfig: ApplicationConfig = {
  providers: [
    provideTableBroMatSkin()
  ]
};
`}
  ],
  react: [
    {file: 'OrdersTable.tsx', language: 'tsx', code: `import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import {useEffect, useRef} from 'react';

import {dispatchAction, events, type TableBroHTMLElement} from '@table-bro/core';

import {cols, conf, type OrderFilters, orders} from './orders';

export function OrdersTable() {
  const table = useRef<TableBroHTMLElement>(null);

  useEffect(() => {
    // The table renders after the effects of React, which render the elements of the skin
    queueMicrotask(() => table.current!.configure({cols, rows: orders, conf}));
  }, []);

  // Your filters go to the table
  function onPrice50Plus(price50Plus: boolean) {
    const filters: OrderFilters = {price50Plus};

    dispatchAction(table.current!, events.filtersFilterEvent, filters);
  }

  return (
    <>
      <FormControlLabel label="Price $50+" control={<Switch onChange={(_, checked) => onPrice50Plus(checked)} />} />
      <table-bro ref={table}></table-bro>
    </>
  );
}
`, bootstrap: `import {useEffect, useRef} from 'react';

import {dispatchAction, events, type TableBroHTMLElement} from '@table-bro/core';

import {cols, conf, type OrderFilters, orders} from './orders';

export function OrdersTable() {
  const table = useRef<TableBroHTMLElement>(null);

  useEffect(() => {
    // The table renders after the effects of React, which render the elements of the skin
    queueMicrotask(() => table.current!.configure({cols, rows: orders, conf}));
  }, []);

  // Your filters go to the table
  function onPrice50Plus(price50Plus: boolean) {
    const filters: OrderFilters = {price50Plus};

    dispatchAction(table.current!, events.filtersFilterEvent, filters);
  }

  return (
    <>
      <label><input type="checkbox" role="switch" onChange={({currentTarget}) => onPrice50Plus(currentTarget.checked)} /> Price $50+</label>
      <table-bro ref={table}></table-bro>
    </>
  );
}
`},
    {file: 'orders.ts', language: 'ts', code: `import type {BroCol, BroConfig, BroFilters, BroRow} from '@table-bro/core';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

/** Your filters, next to the search of the table. */
export type OrderFilters = BroFilters<Order, {
  price50Plus?: boolean;
}>;

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'}
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57},
  {id: 3, description: 'Sleek Granite Lamp', price: 13}
];

export const conf: BroConfig<Order> = {
  skin: 'mui',
  toolbarTitle: 'Orders',
  // Your rule for the rows by your filters
  filtersTransform: (rows: Order[], filters: OrderFilters) => rows.filter(row => !filters.price50Plus || row.price >= 50)
};
`}
  ],
  solid: [
    {file: 'OrdersTable.tsx', language: 'tsx', code: `import FormControlLabel from '@suid/material/FormControlLabel';
import Switch from '@suid/material/Switch';
import {onMount} from 'solid-js';

import {dispatchAction, events, type TableBroHTMLElement} from '@table-bro/core';

import {cols, conf, type OrderFilters, orders} from './orders';

export function OrdersTable() {
  let table!: TableBroHTMLElement;

  onMount(() => table.configure({cols, rows: orders, conf}));

  // Your filters go to the table
  function onPrice50Plus(price50Plus: boolean) {
    const filters: OrderFilters = {price50Plus};

    dispatchAction(table, events.filtersFilterEvent, filters);
  }

  return (
    <>
      <FormControlLabel label="Price $50+" control={<Switch onChange={(_, checked) => onPrice50Plus(checked)} />} />
      <table-bro ref={table}></table-bro>
    </>
  );
}
`, bootstrap: `import {onMount} from 'solid-js';

import {dispatchAction, events, type TableBroHTMLElement} from '@table-bro/core';

import {cols, conf, type OrderFilters, orders} from './orders';

export function OrdersTable() {
  let table!: TableBroHTMLElement;

  onMount(() => table.configure({cols, rows: orders, conf}));

  // Your filters go to the table
  function onPrice50Plus(price50Plus: boolean) {
    const filters: OrderFilters = {price50Plus};

    dispatchAction(table, events.filtersFilterEvent, filters);
  }

  return (
    <>
      <label><input type="checkbox" role="switch" onChange={({currentTarget}) => onPrice50Plus(currentTarget.checked)} /> Price $50+</label>
      <table-bro ref={table}></table-bro>
    </>
  );
}
`},
    {file: 'orders.ts', language: 'ts', code: `import type {BroCol, BroConfig, BroFilters, BroRow} from '@table-bro/core';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

/** Your filters, next to the search of the table. */
export type OrderFilters = BroFilters<Order, {
  price50Plus?: boolean;
}>;

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'}
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57},
  {id: 3, description: 'Sleek Granite Lamp', price: 13}
];

export const conf: BroConfig<Order> = {
  skin: 'suid',
  toolbarTitle: 'Orders',
  // Your rule for the rows by your filters
  filtersTransform: (rows: Order[], filters: OrderFilters) => rows.filter(row => !filters.price50Plus || row.price >= 50)
};
`}
  ],
  svelte: [
    {file: 'OrdersTable.svelte', language: 'svelte', code: `<script lang="ts">
  import {Switch} from 'm3-svelte';
  import {onMount} from 'svelte';

  import {dispatchAction, events, type TableBroHTMLElement} from '@table-bro/core';

  import {cols, conf, type OrderFilters, orders} from './orders';

  let table: TableBroHTMLElement;
  let price50Plus = $state(false);

  onMount(() => table.configure({cols, rows: orders, conf}));

  // Your filters go to the table
  function onPrice50Plus() {
    const filters: OrderFilters = {price50Plus};

    dispatchAction(table, events.filtersFilterEvent, filters);
  }
</script>

<label style="display: inline-flex; align-items: center; gap: .75rem">
  <Switch bind:checked={price50Plus} onchange={onPrice50Plus} />
  Price $50+
</label>
<table-bro bind:this={table}></table-bro>
`, bootstrap: `<script lang="ts">
  import {onMount} from 'svelte';

  import {dispatchAction, events, type TableBroHTMLElement} from '@table-bro/core';

  import {cols, conf, type OrderFilters, orders} from './orders';

  let table: TableBroHTMLElement;
  let price50Plus = $state(false);

  onMount(() => table.configure({cols, rows: orders, conf}));

  // Your filters go to the table
  function onPrice50Plus() {
    const filters: OrderFilters = {price50Plus};

    dispatchAction(table, events.filtersFilterEvent, filters);
  }
</script>

<label><input type="checkbox" role="switch" bind:checked={price50Plus} onchange={onPrice50Plus}> Price $50+</label>
<table-bro bind:this={table}></table-bro>
`},
    {file: 'orders.ts', language: 'ts', code: `import type {BroCol, BroConfig, BroFilters, BroRow} from '@table-bro/core';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

/** Your filters, next to the search of the table. */
export type OrderFilters = BroFilters<Order, {
  price50Plus?: boolean;
}>;

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'}
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57},
  {id: 3, description: 'Sleek Granite Lamp', price: 13}
];

export const conf: BroConfig<Order> = {
  skin: 'm3-svelte',
  toolbarTitle: 'Orders',
  // Your rule for the rows by your filters
  filtersTransform: (rows: Order[], filters: OrderFilters) => rows.filter(row => !filters.price50Plus || row.price >= 50)
};
`}
  ],
  vue: [
    {file: 'OrdersTable.vue', language: 'vue', code: `<script setup lang="ts">
import {onMounted, ref, useTemplateRef} from 'vue';
import {VSwitch} from 'vuetify/components/VSwitch';

import {dispatchAction, events, type TableBroHTMLElement} from '@table-bro/core';

import {cols, conf, type OrderFilters, orders} from './orders';

const table = useTemplateRef<TableBroHTMLElement>('table');
const price50Plus = ref(false);

onMounted(() => table.value!.configure({cols, rows: orders, conf}));

// Your filters go to the table
function onPrice50Plus() {
  const filters: OrderFilters = {price50Plus: price50Plus.value};

  dispatchAction(table.value!, events.filtersFilterEvent, filters);
}
</script>

<template>
  <VSwitch label="Price $50+" color="primary" hide-details v-model="price50Plus" @update:model-value="onPrice50Plus" />
  <table-bro ref="table"></table-bro>
</template>
`, bootstrap: `<script setup lang="ts">
import {onMounted, ref, useTemplateRef} from 'vue';

import {dispatchAction, events, type TableBroHTMLElement} from '@table-bro/core';

import {cols, conf, type OrderFilters, orders} from './orders';

const table = useTemplateRef<TableBroHTMLElement>('table');
const price50Plus = ref(false);

onMounted(() => table.value!.configure({cols, rows: orders, conf}));

// Your filters go to the table
function onPrice50Plus() {
  const filters: OrderFilters = {price50Plus: price50Plus.value};

  dispatchAction(table.value!, events.filtersFilterEvent, filters);
}
</script>

<template>
  <label><input type="checkbox" role="switch" v-model="price50Plus" @change="onPrice50Plus"> Price $50+</label>
  <table-bro ref="table"></table-bro>
</template>
`},
    {file: 'orders.ts', language: 'ts', code: `import type {BroCol, BroConfig, BroFilters, BroRow} from '@table-bro/core';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

/** Your filters, next to the search of the table. */
export type OrderFilters = BroFilters<Order, {
  price50Plus?: boolean;
}>;

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'}
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57},
  {id: 3, description: 'Sleek Granite Lamp', price: 13}
];

export const conf: BroConfig<Order> = {
  skin: 'vuetify',
  toolbarTitle: 'Orders',
  // Your rule for the rows by your filters
  filtersTransform: (rows: Order[], filters: OrderFilters) => rows.filter(row => !filters.price50Plus || row.price >= 50)
};
`}
  ],
  vanilla: [
    {file: 'orders-table.ts', language: 'ts', code: `import {dispatchAction, events} from '@table-bro/core';

import {cols, conf, type OrderFilters, orders} from './orders';

const table = document.createElement('table-bro');
const label = document.createElement('label');

label.innerHTML = '<input type="checkbox" role="switch" name="price50Plus"> Price $50+';
label.querySelector('input')!.addEventListener('change', onPrice50Plus);
table.configure({cols, rows: orders, conf});
document.body.append(label, table);

// Your filters go to the table
function onPrice50Plus(this: HTMLInputElement) {
  const filters: OrderFilters = {price50Plus: this.checked};

  dispatchAction(table, events.filtersFilterEvent, filters);
}
`},
    {file: 'orders.ts', language: 'ts', code: `import type {BroCol, BroConfig, BroFilters, BroRow} from '@table-bro/core';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

/** Your filters, next to the search of the table. */
export type OrderFilters = BroFilters<Order, {
  price50Plus?: boolean;
}>;

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'}
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57},
  {id: 3, description: 'Sleek Granite Lamp', price: 13}
];

export const conf: BroConfig<Order> = {
  skin: 'bs',
  toolbarTitle: 'Orders',
  // Your rule for the rows by your filters
  filtersTransform: (rows: Order[], filters: OrderFilters) => rows.filter(row => !filters.price50Plus || row.price >= 50)
};
`}
  ]
};
