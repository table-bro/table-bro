// Written by npm run sync:docs-examples from samples/docs: change the files there
import type {BroDocExampleFiles} from '../examples.js';

/** The code of the example multi-row-selection in each framework. */
export const multiRowSelectionFiles: BroDocExampleFiles = {
  angular: [
    {file: 'multi-row-selection.ts', language: 'ts', code: `import {ChangeDetectionStrategy, Component, signal, viewChild} from '@angular/core';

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

  // Input: the checkboxes and the buttons for the selected rows
  conf = signal<BroConfig<Order>>({
    skin: 'mat',
    toolbarTitle: 'Orders',
    rowSelection: true,
    components: {
      toolbarSelection: {
        buttons: [
          {buttonTitle: 'Delete', eventType: 'orders-delete', iconHTML: 'delete', buttonTooltip: 'Delete'}
        ]
      }
    }
  });

  private table = viewChild.required<TableBroNg<Order>>(TableBroNg);
  /** The orders before the last deletion, for Undo. */
  private previous: Order[] = [];

  // Output: the actions of the table and of your buttons
  onAction({action, data}: BroActionDetail<Order>) {
    if (action === 'bro-selection-change') {
      console.log('Selected orders', data?.rows);
    } else if (action === 'orders-delete' && data?.rows) {
      const deleted = new Set(data.rows.map(({id}) => id));

      this.previous = this.rows();
      // The deleted rows leave the selection by themselves
      this.rows.set(this.previous.filter(({id}) => !deleted.has(id)));
      this.table().showToast({text: \`\${deleted.size} deleted\`, action: {buttonTitle: 'Undo', eventType: 'orders-restore'}});
    } else if (action === 'orders-restore') {
      this.rows.set(this.previous);
    }
  }
}
`},
    {file: 'app.config.ts', language: 'ts', code: `import type {ApplicationConfig} from '@angular/core';

import {provideTableBroMatSkin, withRowSelection} from '@table-bro/angular-material';

// The other skins: import {withRowSelection} from '@table-bro/react-mui', and call withRowSelection() before the first table
export const appConfig: ApplicationConfig = {
  providers: [
    provideTableBroMatSkin(withRowSelection())
  ]
};
`}
  ],
  react: [
    {file: 'OrdersTable.tsx', language: 'tsx', code: `import {useEffect, useRef} from 'react';

import type {BroActionDetail, TableBroHTMLElement} from '@table-bro/core';

import {cols, conf, type Order, orders} from './orders';

export function OrdersTable() {
  const table = useRef<TableBroHTMLElement>(null);

  useEffect(() => {
    const element = table.current!;
    let rows = orders;
    let previous = orders; // the orders before the last deletion, for Undo

    // Output: the actions of the table and of your buttons
    const onAction = ({detail: {action, data}}: CustomEvent<BroActionDetail<Order>>) => {
      if (action === 'bro-selection-change') {
        console.log('Selected orders', data?.rows);
      } else if (action === 'orders-delete' && data?.rows) {
        const deleted = new Set(data.rows.map(({id}) => id));

        previous = rows;
        // The deleted rows leave the selection by themselves
        rows = rows.filter(({id}) => !deleted.has(id));
        element.replaceRows(rows);
        element.showToast({text: \`\${deleted.size} deleted\`, action: {buttonTitle: 'Undo', eventType: 'orders-restore'}});
      } else if (action === 'orders-restore') {
        rows = previous;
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

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'}
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57},
  {id: 3, description: 'Sleek Granite Lamp', price: 13}
];

// Input: the checkboxes and the buttons for the selected rows
export const conf: BroConfig<Order> = {
  skin: 'mui',
  toolbarTitle: 'Orders',
  rowSelection: true,
  components: {
    toolbarSelection: {
      buttons: [
        {buttonTitle: 'Delete', eventType: 'orders-delete', iconHTML: 'delete', buttonTooltip: 'Delete'}
      ]
    }
  }
};
`},
    {file: 'skin.ts', language: 'ts', code: `// Once in the application, before its first table
import {withRowSelection} from '@table-bro/react-mui';

withRowSelection();
`}
  ],
  solid: [
    {file: 'OrdersTable.tsx', language: 'tsx', code: `import {onMount} from 'solid-js';

import type {BroActionDetail, TableBroHTMLElement} from '@table-bro/core';

import {cols, conf, orders} from './orders';

export function OrdersTable() {
  let table!: TableBroHTMLElement;
  let rows = orders;
  let previous = orders; // the orders before the last deletion, for Undo

  onMount(() => table.configure({cols, rows, conf}));

  // Output: the actions of the table and of your buttons
  function onAction({detail: {action, data}}: CustomEvent<BroActionDetail>) {
    if (action === 'bro-selection-change') {
      console.log('Selected orders', data?.rows);
    } else if (action === 'orders-delete' && data?.rows) {
      const deleted = new Set(data.rows.map(({id}) => id));

      previous = rows;
      // The deleted rows leave the selection by themselves
      rows = rows.filter(({id}) => !deleted.has(id));
      table.replaceRows(rows);
      table.showToast({text: \`\${deleted.size} deleted\`, action: {buttonTitle: 'Undo', eventType: 'orders-restore'}});
    } else if (action === 'orders-restore') {
      rows = previous;
      table.replaceRows(rows);
    }
  }

  return <table-bro ref={table} on:bro-action={onAction}></table-bro>;
}
`},
    {file: 'orders.ts', language: 'ts', code: `import type {BroCol, BroConfig, BroRow} from '@table-bro/core';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'}
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57},
  {id: 3, description: 'Sleek Granite Lamp', price: 13}
];

// Input: the checkboxes and the buttons for the selected rows
export const conf: BroConfig<Order> = {
  skin: 'suid',
  toolbarTitle: 'Orders',
  rowSelection: true,
  components: {
    toolbarSelection: {
      buttons: [
        {buttonTitle: 'Delete', eventType: 'orders-delete', iconHTML: 'delete', buttonTooltip: 'Delete'}
      ]
    }
  }
};
`},
    {file: 'skin.ts', language: 'ts', code: `// Once in the application, before its first table
import {withRowSelection} from '@table-bro/solid-suid';

withRowSelection();
`}
  ],
  svelte: [
    {file: 'OrdersTable.svelte', language: 'svelte', code: `<script lang="ts">
  import {onMount} from 'svelte';

  import type {BroActionDetail, TableBroHTMLElement} from '@table-bro/core';

  import {cols, conf, type Order, orders} from './orders';

  let table: TableBroHTMLElement;
  let rows = orders;
  let previous = orders; // the orders before the last deletion, for Undo

  onMount(() => table.configure({cols, rows, conf}));

  // Output: the actions of the table and of your buttons
  function onAction({detail: {action, data}}: CustomEvent<BroActionDetail<Order>>) {
    if (action === 'bro-selection-change') {
      console.log('Selected orders', data?.rows);
    } else if (action === 'orders-delete' && data?.rows) {
      const deleted = new Set(data.rows.map(({id}) => id));

      previous = rows;
      // The deleted rows leave the selection by themselves
      rows = rows.filter(({id}) => !deleted.has(id));
      table.replaceRows(rows);
      table.showToast({text: \`\${deleted.size} deleted\`, action: {buttonTitle: 'Undo', eventType: 'orders-restore'}});
    } else if (action === 'orders-restore') {
      rows = previous;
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

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'}
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57},
  {id: 3, description: 'Sleek Granite Lamp', price: 13}
];

// Input: the checkboxes and the buttons for the selected rows
export const conf: BroConfig<Order> = {
  skin: 'm3-svelte',
  toolbarTitle: 'Orders',
  rowSelection: true,
  components: {
    toolbarSelection: {
      buttons: [
        {buttonTitle: 'Delete', eventType: 'orders-delete', iconHTML: 'delete', buttonTooltip: 'Delete'}
      ]
    }
  }
};
`},
    {file: 'skin.ts', language: 'ts', code: `// Once in the application, before its first table
import {withRowSelection} from '@table-bro/svelte-m3';

withRowSelection();
`}
  ],
  vue: [
    {file: 'OrdersTable.vue', language: 'vue', code: `<script setup lang="ts">
import {onMounted, useTemplateRef} from 'vue';

import type {BroActionDetail, TableBroHTMLElement} from '@table-bro/core';

import {cols, conf, type Order, orders} from './orders';

const table = useTemplateRef<TableBroHTMLElement>('table');
let rows = orders;
let previous = orders; // the orders before the last deletion, for Undo

onMounted(() => table.value!.configure({cols, rows, conf}));

// Output: the actions of the table and of your buttons
function onAction({detail: {action, data}}: CustomEvent<BroActionDetail<Order>>) {
  if (action === 'bro-selection-change') {
    console.log('Selected orders', data?.rows);
  } else if (action === 'orders-delete' && data?.rows) {
    const deleted = new Set(data.rows.map(({id}) => id));

    previous = rows;
    // The deleted rows leave the selection by themselves
    rows = rows.filter(({id}) => !deleted.has(id));
    table.value!.replaceRows(rows);
    table.value!.showToast({text: \`\${deleted.size} deleted\`, action: {buttonTitle: 'Undo', eventType: 'orders-restore'}});
  } else if (action === 'orders-restore') {
    rows = previous;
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

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'}
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57},
  {id: 3, description: 'Sleek Granite Lamp', price: 13}
];

// Input: the checkboxes and the buttons for the selected rows
export const conf: BroConfig<Order> = {
  skin: 'vuetify',
  toolbarTitle: 'Orders',
  rowSelection: true,
  components: {
    toolbarSelection: {
      buttons: [
        {buttonTitle: 'Delete', eventType: 'orders-delete', iconHTML: 'delete', buttonTooltip: 'Delete'}
      ]
    }
  }
};
`},
    {file: 'skin.ts', language: 'ts', code: `// Once in the application, before its first table
import {withRowSelection} from '@table-bro/vue-vuetify';

withRowSelection();
`}
  ],
  vanilla: [
    {file: 'orders-table.ts', language: 'ts', code: `import type {BroActionDetail} from '@table-bro/core';

import {cols, conf, type Order, orders} from './orders';

const table = document.createElement('table-bro');
let rows = orders;
let previous = orders; // the orders before the last deletion, for Undo

table.configure({cols, rows, conf});
table.addEventListener('bro-action', onAction);
document.body.append(table);

// Output: the actions of the table and of your buttons
function onAction({detail: {action, data}}: CustomEvent<BroActionDetail<Order>>) {
  if (action === 'bro-selection-change') {
    console.log('Selected orders', data?.rows);
  } else if (action === 'orders-delete' && data?.rows) {
    const deleted = new Set(data.rows.map(({id}) => id));

    previous = rows;
    // The deleted rows leave the selection by themselves
    rows = rows.filter(({id}) => !deleted.has(id));
    table.replaceRows(rows);
    table.showToast({text: \`\${deleted.size} deleted\`, action: {buttonTitle: 'Undo', eventType: 'orders-restore'}});
  } else if (action === 'orders-restore') {
    rows = previous;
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

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'}
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57},
  {id: 3, description: 'Sleek Granite Lamp', price: 13}
];

// Input: the checkboxes and the buttons for the selected rows
export const conf: BroConfig<Order> = {
  skin: 'bs',
  toolbarTitle: 'Orders',
  rowSelection: true,
  components: {
    toolbarSelection: {
      buttons: [
        {buttonTitle: 'Delete', eventType: 'orders-delete'}
      ]
    }
  }
};
`},
    {file: 'skin.ts', language: 'ts', code: `// Once in the application, before its first table
import {withRowSelection} from '@table-bro/bootstrap';

withRowSelection();
`}
  ]
};
