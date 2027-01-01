// Written by npm run sync:docs-examples from samples/docs: change the files there
import type {BroDocExampleFiles} from '../examples.js';

/** The code of the example tags-texts in each framework. */
export const tagsTextsFiles: BroDocExampleFiles = {
  angular: [
    {file: 'tags-texts.ts', language: 'ts', code: `import {ChangeDetectionStrategy, Component, signal} from '@angular/core';

import {TableBroNg}                     from '@table-bro/angular';
import type {BroCol, BroConfig, BroRow} from '@table-bro/core';

interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
  tags: string[];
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
    {title: 'Tags', name: 'tags', component: {selector: 'bro-mat-tags'}}
  ]);

  rows = signal<Order[]>([
    {id: 1, description: 'Ergonomic Steel Chair', price: 80, tags: ['Steel', 'Office']},
    {id: 2, description: 'Handcrafted Wooden Table', price: 57, tags: []},
    {id: 3, description: 'Sleek Granite Lamp', price: 13, tags: ['Granite']}
  ]);

  conf = signal<BroConfig<Order>>({
    skin: 'mat'
  });
}
`},
    {file: 'app.config.ts', language: 'ts', code: `import type {ApplicationConfig} from '@angular/core';

import {provideTableBroMatSkin, withTags} from '@table-bro/angular-material';

export const appConfig: ApplicationConfig = {
  providers: [
    // The tags of the skin, with the text of a cell without items
    provideTableBroMatSkin(withTags({texts: {empty: 'No tags'}}))
  ]
};
`}
  ],
  react: [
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

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
  tags: string[];
}

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'},
  {title: 'Tags', name: 'tags', component: {selector: 'bro-mui-tags'}}
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80, tags: ['Steel', 'Office']},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57, tags: []},
  {id: 3, description: 'Sleek Granite Lamp', price: 13, tags: ['Granite']}
];

export const conf: BroConfig<Order> = {
  skin: 'mui'
};
`},
    {file: 'skin.ts', language: 'ts', code: `// Once in the application, before its first table: the tags of the skin, with the text of a cell without items
import {withTags} from '@table-bro/react-mui';

withTags({texts: {empty: 'No tags'}});
`}
  ],
  solid: [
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

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
  tags: string[];
}

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'},
  {title: 'Tags', name: 'tags', component: {selector: 'bro-suid-tags'}}
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80, tags: ['Steel', 'Office']},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57, tags: []},
  {id: 3, description: 'Sleek Granite Lamp', price: 13, tags: ['Granite']}
];

export const conf: BroConfig<Order> = {
  skin: 'suid'
};
`},
    {file: 'skin.ts', language: 'ts', code: `// Once in the application, before its first table: the tags of the skin, with the text of a cell without items
import {withTags} from '@table-bro/solid-suid';

withTags({texts: {empty: 'No tags'}});
`}
  ],
  svelte: [
    {file: 'OrdersTable.svelte', language: 'svelte', code: `<script lang="ts">
  import {onMount} from 'svelte';

  import type {TableBroHTMLElement} from '@table-bro/core';

  import {cols, conf, orders} from './orders';

  let table: TableBroHTMLElement;

  onMount(() => table.configure({cols, rows: orders, conf}));
</script>

<table-bro bind:this={table}></table-bro>
`},
    {file: 'orders.ts', language: 'ts', code: `import type {BroCol, BroConfig, BroRow} from '@table-bro/core';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
  tags: string[];
}

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'},
  {title: 'Tags', name: 'tags', component: {selector: 'bro-m3-svelte-tags'}}
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80, tags: ['Steel', 'Office']},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57, tags: []},
  {id: 3, description: 'Sleek Granite Lamp', price: 13, tags: ['Granite']}
];

export const conf: BroConfig<Order> = {
  skin: 'm3-svelte'
};
`},
    {file: 'skin.ts', language: 'ts', code: `// Once in the application, before its first table: the tags of the skin, with the text of a cell without items
import {withTags} from '@table-bro/svelte-m3';

withTags({texts: {empty: 'No tags'}});
`}
  ],
  vue: [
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
    {file: 'orders.ts', language: 'ts', code: `import type {BroCol, BroConfig, BroRow} from '@table-bro/core';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
  tags: string[];
}

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'},
  {title: 'Tags', name: 'tags', component: {selector: 'bro-vuetify-tags'}}
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80, tags: ['Steel', 'Office']},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57, tags: []},
  {id: 3, description: 'Sleek Granite Lamp', price: 13, tags: ['Granite']}
];

export const conf: BroConfig<Order> = {
  skin: 'vuetify'
};
`},
    {file: 'skin.ts', language: 'ts', code: `// Once in the application, before its first table: the tags of the skin, with the text of a cell without items
import {withTags} from '@table-bro/vue-vuetify';

withTags({texts: {empty: 'No tags'}});
`}
  ],
  vanilla: [
    {file: 'orders-table.ts', language: 'ts', code: `import {cols, conf, orders} from './orders';

const table = document.createElement('table-bro');

table.configure({cols, rows: orders, conf});
document.body.append(table);
`},
    {file: 'orders.ts', language: 'ts', code: `import type {BroCol, BroConfig, BroRow} from '@table-bro/core';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
  tags: string[];
}

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'},
  {title: 'Tags', name: 'tags', component: {selector: 'bro-bs-tags'}}
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80, tags: ['Steel', 'Office']},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57, tags: []},
  {id: 3, description: 'Sleek Granite Lamp', price: 13, tags: ['Granite']}
];

export const conf: BroConfig<Order> = {
  skin: 'bs'
};
`},
    {file: 'skin.ts', language: 'ts', code: `// Once in the application, before its first table: the tags of the skin, with the text of a cell without items
import {withTags} from '@table-bro/bootstrap';

withTags({texts: {empty: 'No tags'}});
`}
  ]
};
