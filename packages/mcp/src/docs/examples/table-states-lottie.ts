// Written by npm run sync:docs-examples from samples/docs: change the files there
import type {BroDocExampleFiles} from '../examples.js';

/** The code of the example table-states-lottie in each framework. */
export const tableStatesLottieFiles: BroDocExampleFiles = {
  angular: [
    {file: 'table-states-lottie.ts', language: 'ts', code: `import {ChangeDetectionStrategy, Component, signal} from '@angular/core';

import {TableBroNg}             from '@table-bro/angular';
import type {BroCol, BroConfig} from '@table-bro/core';

import {loadOrders, type Order} from './api';

@Component({
  selector: 'app-orders',
  template: \`
    <table-bro-ng [cols]="cols()" [rows]="rows()" [conf]="conf()"
                  [failed]="failed()"></table-bro-ng>\`,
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

  rows = signal<Order[] | undefined>(undefined);

  conf = signal<BroConfig<Order>>({
    skin: 'mat',
    toolbarTitle: 'Orders',
    components: {
      state: {
        fontIcon: false, // the skin shows the icons of a font by default
        lottie: true,
        lottieHTML: iconSrc => \`<lottie-player autoplay mode="normal" src="\${iconSrc}"></lottie-player>\`,
        states: {
          loading: ['lottie/mat/loading.json', 'Loading'],
          'no-data': ['lottie/mat/no-data.json', 'No data'],
          'not-found': ['lottie/mat/no-data.json', 'No records found'],
          fail: ['lottie/mat/fail.json', 'Failed']
        },
        statesDark: {
          loading: ['lottie/mat/dark/loading.json', 'Loading'],
          'no-data': ['lottie/mat/dark/no-data.json', 'No data'],
          'not-found': ['lottie/mat/dark/no-data.json', 'No records found'],
          fail: ['lottie/mat/dark/fail.json', 'Failed']
        }
      }
    }
  });

  failed = signal<boolean>(false);

  // The table shows Loading until its rows come
  constructor() {
    loadOrders().then(rows => this.rows.set(rows), () => this.failed.set(true));
  }
}
`},
    {file: 'api.ts', language: 'ts', code: `import type {BroRow} from '@table-bro/core';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

// Your API
export async function loadOrders(): Promise<Order[]> {
  const response = await fetch('/api/orders');

  if (!response.ok) {
    throw new Error(\`The server answered \${response.status}\`);
  }

  return response.json();
}
`},
    {file: 'app.config.ts', language: 'ts', code: `import type {ApplicationConfig} from '@angular/core';

import {provideTableBroMatSkin} from '@table-bro/angular-material';

// The player of the animations: the element <lottie-player>
import '@lottiefiles/lottie-player';

export const appConfig: ApplicationConfig = {
  providers: [
    provideTableBroMatSkin()
  ]
};
`},
    {file: 'angular.json', language: 'json', code: `{
  "projects": {
    "your-application": {
      "architect": {
        "build": {
          "options": {
            "assets": [
              {
                "glob": "**/*",
                "input": "node_modules/@table-bro/core/dist/lottie",
                "output": "lottie"
              }
            ]
          }
        }
      }
    }
  }
}
`}
  ],
  react: [
    {file: 'OrdersTable.tsx', language: 'tsx', code: `import {useEffect, useRef} from 'react';

import type {TableBroHTMLElement} from '@table-bro/core';

import {loadOrders} from './api';
import {cols, conf} from './orders';

export function OrdersTable() {
  const table = useRef<TableBroHTMLElement>(null);

  useEffect(() => {
    const element = table.current!;

    // The table renders after the effects of React, which render the elements of the skin
    queueMicrotask(() => {
      // The table shows Loading until its rows come
      element.configure({cols, conf});
      loadOrders().then(rows => element.replaceRows(rows), () => element.setState('fail'));
    });
  }, []);

  return <table-bro ref={table}></table-bro>;
}
`},
    {file: 'orders.ts', language: 'ts', code: `import type {BroCol, BroConfig, BroRow} from '@table-bro/core';
import failDark                         from '@table-bro/core/dist/lottie/mat/dark/fail.json?url';
import loadingDark                      from '@table-bro/core/dist/lottie/mat/dark/loading.json?url';
import noDataDark                       from '@table-bro/core/dist/lottie/mat/dark/no-data.json?url';
// The bundler gives the address of each file
import fail    from '@table-bro/core/dist/lottie/mat/fail.json?url';
import loading from '@table-bro/core/dist/lottie/mat/loading.json?url';
import noData  from '@table-bro/core/dist/lottie/mat/no-data.json?url';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'}
];

export const conf: BroConfig<Order> = {
  skin: 'mui',
  toolbarTitle: 'Orders',
  components: {
    state: {
      fontIcon: false, // the skin shows the icons of a font by default
      lottie: true,
      lottieHTML: iconSrc => \`<lottie-player autoplay mode="normal" src="\${iconSrc}"></lottie-player>\`,
      states: {
        loading: [loading, 'Loading'],
        'no-data': [noData, 'No data'],
        'not-found': [noData, 'No records found'],
        fail: [fail, 'Failed']
      },
      statesDark: {
        loading: [loadingDark, 'Loading'],
        'no-data': [noDataDark, 'No data'],
        'not-found': [noDataDark, 'No records found'],
        fail: [failDark, 'Failed']
      }
    }
  }
};
`},
    {file: 'api.ts', language: 'ts', code: `import type {Order} from './orders';

// Your API
export async function loadOrders(): Promise<Order[]> {
  const response = await fetch('/api/orders');

  if (!response.ok) {
    throw new Error(\`The server answered \${response.status}\`);
  }

  return response.json();
}
`},
    {file: 'skin.ts', language: 'ts', code: `// Once in the application: the player of the animations, the element <lottie-player>
import '@lottiefiles/lottie-player';
`}
  ],
  solid: [
    {file: 'OrdersTable.tsx', language: 'tsx', code: `import {onMount} from 'solid-js';

import type {TableBroHTMLElement} from '@table-bro/core';

import {loadOrders} from './api';
import {cols, conf} from './orders';

export function OrdersTable() {
  let table!: TableBroHTMLElement;

  // The table shows Loading until its rows come
  onMount(() => {
    table.configure({cols, conf});
    loadOrders().then(rows => table.replaceRows(rows), () => table.setState('fail'));
  });

  return <table-bro ref={table}></table-bro>;
}
`},
    {file: 'orders.ts', language: 'ts', code: `import type {BroCol, BroConfig, BroRow} from '@table-bro/core';
import failDark                         from '@table-bro/core/dist/lottie/mat/dark/fail.json?url';
import loadingDark                      from '@table-bro/core/dist/lottie/mat/dark/loading.json?url';
import noDataDark                       from '@table-bro/core/dist/lottie/mat/dark/no-data.json?url';
// The bundler gives the address of each file
import fail    from '@table-bro/core/dist/lottie/mat/fail.json?url';
import loading from '@table-bro/core/dist/lottie/mat/loading.json?url';
import noData  from '@table-bro/core/dist/lottie/mat/no-data.json?url';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'}
];

export const conf: BroConfig<Order> = {
  skin: 'suid',
  toolbarTitle: 'Orders',
  components: {
    state: {
      fontIcon: false, // the skin shows the icons of a font by default
      lottie: true,
      lottieHTML: iconSrc => \`<lottie-player autoplay mode="normal" src="\${iconSrc}"></lottie-player>\`,
      states: {
        loading: [loading, 'Loading'],
        'no-data': [noData, 'No data'],
        'not-found': [noData, 'No records found'],
        fail: [fail, 'Failed']
      },
      statesDark: {
        loading: [loadingDark, 'Loading'],
        'no-data': [noDataDark, 'No data'],
        'not-found': [noDataDark, 'No records found'],
        fail: [failDark, 'Failed']
      }
    }
  }
};
`},
    {file: 'api.ts', language: 'ts', code: `import type {Order} from './orders';

// Your API
export async function loadOrders(): Promise<Order[]> {
  const response = await fetch('/api/orders');

  if (!response.ok) {
    throw new Error(\`The server answered \${response.status}\`);
  }

  return response.json();
}
`},
    {file: 'skin.ts', language: 'ts', code: `// Once in the application: the player of the animations, the element <lottie-player>
import '@lottiefiles/lottie-player';
`}
  ],
  svelte: [
    {file: 'OrdersTable.svelte', language: 'svelte', code: `<script lang="ts">
  import {onMount} from 'svelte';

  import type {TableBroHTMLElement} from '@table-bro/core';

  import {loadOrders} from './api';
  import {cols, conf} from './orders';

  let table: TableBroHTMLElement;

  // The table shows Loading until its rows come
  onMount(() => {
    table.configure({cols, conf});
    loadOrders().then(rows => table.replaceRows(rows), () => table.setState('fail'));
  });
</script>

<table-bro bind:this={table}></table-bro>
`},
    {file: 'orders.ts', language: 'ts', code: `import type {BroCol, BroConfig, BroRow} from '@table-bro/core';
import failDark                         from '@table-bro/core/dist/lottie/mat/dark/fail.json?url';
import loadingDark                      from '@table-bro/core/dist/lottie/mat/dark/loading.json?url';
import noDataDark                       from '@table-bro/core/dist/lottie/mat/dark/no-data.json?url';
// The bundler gives the address of each file
import fail    from '@table-bro/core/dist/lottie/mat/fail.json?url';
import loading from '@table-bro/core/dist/lottie/mat/loading.json?url';
import noData  from '@table-bro/core/dist/lottie/mat/no-data.json?url';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'}
];

export const conf: BroConfig<Order> = {
  skin: 'm3-svelte',
  toolbarTitle: 'Orders',
  components: {
    state: {
      fontIcon: false, // the skin shows the icons of a font by default
      lottie: true,
      lottieHTML: iconSrc => \`<lottie-player autoplay mode="normal" src="\${iconSrc}"></lottie-player>\`,
      states: {
        loading: [loading, 'Loading'],
        'no-data': [noData, 'No data'],
        'not-found': [noData, 'No records found'],
        fail: [fail, 'Failed']
      },
      statesDark: {
        loading: [loadingDark, 'Loading'],
        'no-data': [noDataDark, 'No data'],
        'not-found': [noDataDark, 'No records found'],
        fail: [failDark, 'Failed']
      }
    }
  }
};
`},
    {file: 'api.ts', language: 'ts', code: `import type {Order} from './orders';

// Your API
export async function loadOrders(): Promise<Order[]> {
  const response = await fetch('/api/orders');

  if (!response.ok) {
    throw new Error(\`The server answered \${response.status}\`);
  }

  return response.json();
}
`},
    {file: 'skin.ts', language: 'ts', code: `// Once in the application: the player of the animations, the element <lottie-player>
import '@lottiefiles/lottie-player';
`}
  ],
  vue: [
    {file: 'OrdersTable.vue', language: 'vue', code: `<script setup lang="ts">
import {onMounted, useTemplateRef} from 'vue';

import type {TableBroHTMLElement} from '@table-bro/core';

import {loadOrders} from './api';
import {cols, conf} from './orders';

const table = useTemplateRef<TableBroHTMLElement>('table');

// The table shows Loading until its rows come
onMounted(() => {
  table.value!.configure({cols, conf});
  loadOrders().then(rows => table.value!.replaceRows(rows), () => table.value!.setState('fail'));
});
</script>

<template>
  <table-bro ref="table"></table-bro>
</template>
`},
    {file: 'orders.ts', language: 'ts', code: `import type {BroCol, BroConfig, BroRow} from '@table-bro/core';
import failDark                         from '@table-bro/core/dist/lottie/mat/dark/fail.json?url';
import loadingDark                      from '@table-bro/core/dist/lottie/mat/dark/loading.json?url';
import noDataDark                       from '@table-bro/core/dist/lottie/mat/dark/no-data.json?url';
// The bundler gives the address of each file
import fail    from '@table-bro/core/dist/lottie/mat/fail.json?url';
import loading from '@table-bro/core/dist/lottie/mat/loading.json?url';
import noData  from '@table-bro/core/dist/lottie/mat/no-data.json?url';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'}
];

export const conf: BroConfig<Order> = {
  skin: 'vuetify',
  toolbarTitle: 'Orders',
  components: {
    state: {
      fontIcon: false, // the skin shows the icons of a font by default
      lottie: true,
      lottieHTML: iconSrc => \`<lottie-player autoplay mode="normal" src="\${iconSrc}"></lottie-player>\`,
      states: {
        loading: [loading, 'Loading'],
        'no-data': [noData, 'No data'],
        'not-found': [noData, 'No records found'],
        fail: [fail, 'Failed']
      },
      statesDark: {
        loading: [loadingDark, 'Loading'],
        'no-data': [noDataDark, 'No data'],
        'not-found': [noDataDark, 'No records found'],
        fail: [failDark, 'Failed']
      }
    }
  }
};
`},
    {file: 'api.ts', language: 'ts', code: `import type {Order} from './orders';

// Your API
export async function loadOrders(): Promise<Order[]> {
  const response = await fetch('/api/orders');

  if (!response.ok) {
    throw new Error(\`The server answered \${response.status}\`);
  }

  return response.json();
}
`},
    {file: 'skin.ts', language: 'ts', code: `// Once in the application: the player of the animations, the element <lottie-player>
import '@lottiefiles/lottie-player';
`}
  ],
  vanilla: [
    {file: 'orders-table.ts', language: 'ts', code: `import {loadOrders} from './api';
import {cols, conf} from './orders';

const table = document.createElement('table-bro');

// The table shows Loading until its rows come
table.configure({cols, conf});
loadOrders().then(rows => table.replaceRows(rows), () => table.setState('fail'));
document.body.append(table);
`},
    {file: 'orders.ts', language: 'ts', code: `import type {BroCol, BroConfig, BroRow} from '@table-bro/core';
import failDark                         from '@table-bro/core/dist/lottie/bs/dark/fail.json?url';
import loadingDark                      from '@table-bro/core/dist/lottie/bs/dark/loading.json?url';
import noDataDark                       from '@table-bro/core/dist/lottie/bs/dark/no-data.json?url';
// The bundler gives the address of each file
import fail    from '@table-bro/core/dist/lottie/bs/fail.json?url';
import loading from '@table-bro/core/dist/lottie/bs/loading.json?url';
import noData  from '@table-bro/core/dist/lottie/bs/no-data.json?url';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'}
];

export const conf: BroConfig<Order> = {
  skin: 'bs',
  toolbarTitle: 'Orders',
  components: {
    state: {
      lottie: true,
      lottieHTML: iconSrc => \`<lottie-player autoplay mode="normal" src="\${iconSrc}"></lottie-player>\`,
      states: {
        loading: [loading, 'Loading'],
        'no-data': [noData, 'No data'],
        'not-found': [noData, 'No records found'],
        fail: [fail, 'Failed']
      },
      statesDark: {
        loading: [loadingDark, 'Loading'],
        'no-data': [noDataDark, 'No data'],
        'not-found': [noDataDark, 'No records found'],
        fail: [failDark, 'Failed']
      }
    }
  }
};
`},
    {file: 'api.ts', language: 'ts', code: `import type {Order} from './orders';

// Your API
export async function loadOrders(): Promise<Order[]> {
  const response = await fetch('/api/orders');

  if (!response.ok) {
    throw new Error(\`The server answered \${response.status}\`);
  }

  return response.json();
}
`},
    {file: 'skin.ts', language: 'ts', code: `// Once in the application: the player of the animations, the element <lottie-player>
import '@lottiefiles/lottie-player';
`}
  ]
};
