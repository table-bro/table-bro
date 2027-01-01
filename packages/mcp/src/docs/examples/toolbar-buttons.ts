// Written by npm run sync:docs-examples from samples/docs: change the files there
import type {BroDocExampleFiles} from '../examples.js';

/** The code of the example toolbar-buttons in each framework. */
export const toolbarButtonsFiles: BroDocExampleFiles = {
  angular: [
    {file: 'toolbar-buttons.ts', language: 'ts', code: `import {ChangeDetectionStrategy, Component, signal} from '@angular/core';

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

  conf = signal<BroConfig<Order>>({
    skin: 'mat',
    toolbarTitle: 'Orders',
    components: {
      toolbarMain: {
        buttons: [
          // A button sends its eventType, in this skin it is an icon with a tooltip
          {buttonTitle: 'Copy', eventType: 'orders-copy', iconHTML: 'content_copy', buttonTooltip: 'Copy the descriptions'},
          // A menu: an item sends its value
          {
            buttonTitle: 'More',
            mode: 'navbar-dropdown',
            buttonTooltip: 'More actions',
            options: [
              {value: 'orders-discount', title: 'Discount of $1', iconHTML: 'percent'},
              {divider: true},
              {value: 'orders-clear', title: 'Clear', iconHTML: 'delete'}
            ]
          }
        ]
      }
    }
  });

  // Output: the actions of the table, of your buttons and of your menu
  onAction({action}: BroActionDetail<Order>) {
    if (action === 'orders-copy') {
      navigator.clipboard.writeText(this.rows().map(({description}) => description).join('\\n'));
    } else if (action === 'orders-discount') {
      this.rows.update(rows => rows.map(row => ({...row, price: row.price - 1})));
    } else if (action === 'orders-clear') {
      this.rows.set([]);
    }
  }
}
`},
    {file: 'app.config.ts', language: 'ts', code: `import type {ApplicationConfig} from '@angular/core';

import {provideTableBroMatSkin, withToolbarMenu} from '@table-bro/angular-material';

export const appConfig: ApplicationConfig = {
  providers: [
    provideTableBroMatSkin(withToolbarMenu())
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

    // Output: the actions of the table, of your buttons and of your menu
    const onAction = ({detail: {action}}: CustomEvent<BroActionDetail<Order, OrderAction>>) => {
      if (action === 'orders-copy') {
        navigator.clipboard.writeText(rows.map(({description}) => description).join('\\n'));
      } else if (action === 'orders-discount') {
        rows = rows.map(row => ({...row, price: row.price - 1}));
        element.replaceRows(rows);
      } else if (action === 'orders-clear') {
        rows = [];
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
export type OrderAction = 'orders-copy' | 'orders-discount' | 'orders-clear';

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
  components: {
    toolbarMain: {
      buttons: [
        // A button sends its eventType, in this skin it is an icon with a tooltip
        {buttonTitle: 'Copy', eventType: 'orders-copy', iconHTML: 'content_copy', buttonTooltip: 'Copy the descriptions'},
        // A menu: an item sends its value
        {
          buttonTitle: 'More',
          mode: 'navbar-dropdown',
          buttonTooltip: 'More actions',
          options: [
            {value: 'orders-discount', title: 'Discount of $1', iconHTML: 'percent'},
            {divider: true},
            {value: 'orders-clear', title: 'Clear', iconHTML: 'delete'}
          ]
        }
      ]
    }
  }
};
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

  // Output: the actions of the table, of your buttons and of your menu
  function onAction({detail: {action}}: CustomEvent<BroActionDetail<Order, OrderAction>>) {
    if (action === 'orders-copy') {
      navigator.clipboard.writeText(rows.map(({description}) => description).join('\\n'));
    } else if (action === 'orders-discount') {
      rows = rows.map(row => ({...row, price: row.price - 1}));
      table.replaceRows(rows);
    } else if (action === 'orders-clear') {
      rows = [];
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
export type OrderAction = 'orders-copy' | 'orders-discount' | 'orders-clear';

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
  components: {
    toolbarMain: {
      buttons: [
        // A button sends its eventType, in this skin it is an icon with a tooltip
        {buttonTitle: 'Copy', eventType: 'orders-copy', iconHTML: 'content_copy', buttonTooltip: 'Copy the descriptions'},
        // A menu: an item sends its value
        {
          buttonTitle: 'More',
          mode: 'navbar-dropdown',
          buttonTooltip: 'More actions',
          options: [
            {value: 'orders-discount', title: 'Discount of $1', iconHTML: 'percent'},
            {divider: true},
            {value: 'orders-clear', title: 'Clear', iconHTML: 'delete'}
          ]
        }
      ]
    }
  }
};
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

  // Output: the actions of the table, of your buttons and of your menu
  function onAction({detail: {action}}: CustomEvent<BroActionDetail<Order, OrderAction>>) {
    if (action === 'orders-copy') {
      navigator.clipboard.writeText(rows.map(({description}) => description).join('\\n'));
    } else if (action === 'orders-discount') {
      rows = rows.map(row => ({...row, price: row.price - 1}));
      table.replaceRows(rows);
    } else if (action === 'orders-clear') {
      rows = [];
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
export type OrderAction = 'orders-copy' | 'orders-discount' | 'orders-clear';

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
  components: {
    toolbarMain: {
      buttons: [
        // A button sends its eventType, in this skin it is an icon with a tooltip
        {buttonTitle: 'Copy', eventType: 'orders-copy', iconHTML: 'content_copy', buttonTooltip: 'Copy the descriptions'},
        // A menu: an item sends its value
        {
          buttonTitle: 'More',
          mode: 'navbar-dropdown',
          buttonTooltip: 'More actions',
          options: [
            {value: 'orders-discount', title: 'Discount of $1', iconHTML: 'percent'},
            {divider: true},
            {value: 'orders-clear', title: 'Clear', iconHTML: 'delete'}
          ]
        }
      ]
    }
  }
};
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

// Output: the actions of the table, of your buttons and of your menu
function onAction({detail: {action}}: CustomEvent<BroActionDetail<Order, OrderAction>>) {
  if (action === 'orders-copy') {
    navigator.clipboard.writeText(rows.map(({description}) => description).join('\\n'));
  } else if (action === 'orders-discount') {
    rows = rows.map(row => ({...row, price: row.price - 1}));
    table.value!.replaceRows(rows);
  } else if (action === 'orders-clear') {
    rows = [];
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
export type OrderAction = 'orders-copy' | 'orders-discount' | 'orders-clear';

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
  components: {
    toolbarMain: {
      buttons: [
        // A button sends its eventType, in this skin it is an icon with a tooltip
        {buttonTitle: 'Copy', eventType: 'orders-copy', iconHTML: 'content_copy', buttonTooltip: 'Copy the descriptions'},
        // A menu: an item sends its value
        {
          buttonTitle: 'More',
          mode: 'navbar-dropdown',
          buttonTooltip: 'More actions',
          options: [
            {value: 'orders-discount', title: 'Discount of $1', iconHTML: 'percent'},
            {divider: true},
            {value: 'orders-clear', title: 'Clear', iconHTML: 'delete'}
          ]
        }
      ]
    }
  }
};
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

// Output: the actions of the table, of your buttons and of your menu
function onAction({detail: {action}}: CustomEvent<BroActionDetail<Order, OrderAction>>) {
  if (action === 'orders-copy') {
    navigator.clipboard.writeText(rows.map(({description}) => description).join('\\n'));
  } else if (action === 'orders-discount') {
    rows = rows.map(row => ({...row, price: row.price - 1}));
    table.replaceRows(rows);
  } else if (action === 'orders-clear') {
    rows = [];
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
export type OrderAction = 'orders-copy' | 'orders-discount' | 'orders-clear';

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
  components: {
    toolbarMain: {
      buttons: [
        // A button sends its eventType
        {buttonTitle: 'Copy', eventType: 'orders-copy'},
        // A menu: an item sends its value
        {
          buttonTitle: 'More',
          mode: 'navbar-dropdown',
          options: [
            {value: 'orders-discount', title: 'Discount of $1'},
            {divider: true},
            {value: 'orders-clear', title: 'Clear'}
          ]
        }
      ]
    }
  }
};
`}
  ]
};
