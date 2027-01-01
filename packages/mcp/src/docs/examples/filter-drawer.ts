// Written by npm run sync:docs-examples from samples/docs: change the files there
import type {BroDocExampleFiles} from '../examples.js';

/** The code of the example filter-drawer in each framework. */
export const filterDrawerFiles: BroDocExampleFiles = {
  angular: [
    {file: 'filter-drawer.ts', language: 'ts', code: `import {ChangeDetectionStrategy, Component, signal} from '@angular/core';

import {TableBroFilterDrawerContainerNg}                             from '@table-bro/angular-material';
import {type BroCol, type BroConfig, events, matchesFilterCondition} from '@table-bro/core';

import {OrderFiltersComponent}    from './order-filters.component';
import type {Order, OrderFilters} from './orders';

@Component({
  selector: 'app-orders',
  template: \`
    <table-bro-filter-drawer-container-ng [cols]="cols()" [rows]="rows()" [conf]="conf()"
                                          [filter]="filter()">
      <app-order-filters (changeFilters)="filter.set($event)"></app-order-filters>
    </table-bro-filter-drawer-container-ng>\`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TableBroFilterDrawerContainerNg,

    OrderFiltersComponent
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
          // The button that opens the drawer
          {buttonTitle: 'Filters', eventType: events.filtersToggleEvent, iconHTML: 'filter_list', buttonTooltip: 'Filters'}
        ]
      }
    },
    // Local mode: your rule for the rows. In the server mode the filters come in \`query.filter\` of the load event
    filtersTransform: (rows: Order[], filters: OrderFilters) => rows.filter(row => {
      return matchesFilterCondition(row.price, {gte: filters.priceFrom, lte: filters.priceTo});
    })
  });

  filter = signal<OrderFilters | undefined>(undefined);
}
`, bootstrap: `import {ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, signal} from '@angular/core';

import {TableBroNg}                                                  from '@table-bro/angular';
import {type BroCol, type BroConfig, events, matchesFilterCondition} from '@table-bro/core';

import type {Order, OrderFilters} from './orders';
import {OrderFiltersComponent}    from './order-filters.component';

@Component({
  selector: 'app-orders',
  template: \`
    <table-bro-filter-drawer-container skin="bs">
      <table-bro-ng [cols]="cols()" [rows]="rows()" [conf]="conf()"
                    [filter]="filter()"></table-bro-ng>
      <app-order-filters slot="filters" (changeFilters)="filter.set($event)"></app-order-filters>
    </table-bro-filter-drawer-container>\`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // The container of the drawer is an element of the core
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [
    TableBroNg,

    OrderFiltersComponent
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
    components: {
      toolbarMain: {
        buttons: [
          // The button that opens the drawer
          {buttonTitle: 'Filters', eventType: events.filtersToggleEvent}
        ]
      }
    },
    // Local mode: your rule for the rows. In the server mode the filters come in \`query.filter\` of the load event
    filtersTransform: (rows: Order[], filters: OrderFilters) => rows.filter(row => {
      return matchesFilterCondition(row.price, {gte: filters.priceFrom, lte: filters.priceTo});
    })
  });

  filter = signal<OrderFilters | undefined>(undefined);
}
`},
    {file: 'order-filters.component.ts', language: 'ts', code: `import {ChangeDetectionStrategy, Component, inject, output} from '@angular/core';
import {takeUntilDestroyed}                                 from '@angular/core/rxjs-interop';
import {FormBuilder, ReactiveFormsModule}                   from '@angular/forms';

import {MatButtonModule}    from '@angular/material/button';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule}     from '@angular/material/input';

import type {OrderFilters} from './orders';

@Component({
  selector: 'app-order-filters',
  template: \`
    <form [formGroup]="form">
      <mat-form-field style="width: 100%">
        <mat-label>Price from</mat-label>
        <input matInput type="number" name="priceFrom" formControlName="priceFrom">
      </mat-form-field>

      <mat-form-field style="width: 100%">
        <mat-label>Price to</mat-label>
        <input matInput type="number" name="priceTo" formControlName="priceTo">
      </mat-form-field>

      <button matButton type="button" (click)="form.reset()">Clear</button>
    </form>\`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,

    MatButtonModule,
    MatFormFieldModule,
    MatInputModule
  ]
})
export class OrderFiltersComponent {
  changeFilters = output<OrderFilters>();

  form = inject(FormBuilder).group({
    priceFrom: <number | null>null,
    priceTo: <number | null>null
  });

  constructor() {
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(({priceFrom, priceTo}) => {
      this.changeFilters.emit({priceFrom: priceFrom ?? undefined, priceTo: priceTo ?? undefined});
    });
  }
}
`, bootstrap: `import {ChangeDetectionStrategy, Component, inject, output} from '@angular/core';
import {takeUntilDestroyed}                                 from '@angular/core/rxjs-interop';
import {FormBuilder, ReactiveFormsModule}                   from '@angular/forms';

import type {OrderFilters} from './orders';

@Component({
  selector: 'app-order-filters',
  template: \`
    <form [formGroup]="form">
      <p><label>Price from <input type="number" class="form-control" formControlName="priceFrom" name="priceFrom"></label></p>
      <p><label>Price to <input type="number" class="form-control" formControlName="priceTo" name="priceTo"></label></p>
      <button type="button" (click)="form.reset()">Clear</button>
    </form>\`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule
  ]
})
export class OrderFiltersComponent {
  changeFilters = output<OrderFilters>();

  form = inject(FormBuilder).group({
    priceFrom: <number | null>null,
    priceTo: <number | null>null
  });

  constructor() {
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(({priceFrom, priceTo}) => {
      this.changeFilters.emit({priceFrom: priceFrom ?? undefined, priceTo: priceTo ?? undefined});
    });
  }
}
`},
    {file: 'orders.ts', language: 'ts', code: `import type {BroFilters, BroRow} from '@table-bro/core';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

/** The filters of the drawer: a cleared one is undefined. */
export type OrderFilters = BroFilters<Order, {
  priceFrom?: number;
  priceTo?: number;
}>;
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
    {file: 'OrderFiltersForm.tsx', language: 'tsx', code: `import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import {useState} from 'react';

import type {OrderFilters} from './orders';

export function OrderFiltersForm({onFilters}: {onFilters: (filters: OrderFilters) => void}) {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  // A cleared field goes as an empty value
  function change(from: string, to: string) {
    setFrom(from);
    setTo(to);
    onFilters({priceFrom: from ? Number(from) : undefined, priceTo: to ? Number(to) : undefined});
  }

  return (
    <>
      <TextField fullWidth margin="dense" type="number" name="priceFrom" label="Price from" value={from} onChange={({target}) => change(target.value, to)} />
      <TextField fullWidth margin="dense" type="number" name="priceTo" label="Price to" value={to} onChange={({target}) => change(from, target.value)} />
      <Button onClick={() => change('', '')}>Clear</Button>
    </>
  );
}
`, bootstrap: `import {useRef} from 'react';

import type {OrderFilters} from './orders';

export function OrderFiltersForm({onFilters}: {onFilters: (filters: OrderFilters) => void}) {
  const form = useRef<HTMLFormElement>(null);

  // A cleared field goes as an empty value
  function change() {
    const {priceFrom, priceTo} = Object.fromEntries(new FormData(form.current!));

    onFilters({priceFrom: priceFrom ? Number(priceFrom) : undefined, priceTo: priceTo ? Number(priceTo) : undefined});
  }

  function clear() {
    form.current!.reset();
    change();
  }

  return (
    <form ref={form} onInput={change}>
      <p><label>Price from <input type="number" name="priceFrom" className="form-control" /></label></p>
      <p><label>Price to <input type="number" name="priceTo" className="form-control" /></label></p>
      <button type="button" onClick={clear}>Clear</button>
    </form>
  );
}
`},
    {file: 'OrdersTable.tsx', language: 'tsx', code: `import {useEffect, useRef} from 'react';

import {dispatchAction, events, type TableBroHTMLElement} from '@table-bro/core';

import {OrderFiltersForm} from './OrderFiltersForm';
import {cols, conf, type OrderFilters, orders} from './orders';

export function OrdersTable() {
  const table = useRef<TableBroHTMLElement>(null);

  useEffect(() => {
    // The table renders after the effects of React, which render the elements of the skin
    queueMicrotask(() => table.current!.configure({cols, rows: orders, conf}));
  }, []);

  // Your filters go to the table
  const onFilters = (filters: OrderFilters) => dispatchAction(table.current!, events.filtersFilterEvent, filters);

  return (
    <table-bro-filter-drawer-container skin="mui">
      <table-bro ref={table}></table-bro>
      <div slot="filters"><OrderFiltersForm onFilters={onFilters} /></div>
    </table-bro-filter-drawer-container>
  );
}
`},
    {file: 'orders.ts', language: 'ts', code: `import {type BroCol, type BroConfig, type BroFilters, type BroRow, events, matchesFilterCondition} from '@table-bro/core';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

/** The filters of the drawer: a cleared one is undefined. */
export type OrderFilters = BroFilters<Order, {
  priceFrom?: number;
  priceTo?: number;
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
  components: {
    toolbarMain: {
      buttons: [
        // The button that opens the drawer
        {buttonTitle: 'Filters', eventType: events.filtersToggleEvent, iconHTML: 'filter_list', buttonTooltip: 'Filters'}
      ]
    }
  },
  // Local mode: your rule for the rows. In the server mode the filters come in \`query.filter\` of the load event
  filtersTransform: (rows: Order[], filters: OrderFilters) => rows.filter(row => {
    return matchesFilterCondition(row.price, {gte: filters.priceFrom, lte: filters.priceTo});
  })
};
`},
    {file: 'elements.d.ts', language: 'ts', code: `// The element of the drawer in the JSX of React
import type {DetailedHTMLProps, HTMLAttributes} from 'react';

import type {BroFilterDrawerHTMLElement} from '@table-bro/core';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'table-bro-filter-drawer-container': DetailedHTMLProps<HTMLAttributes<BroFilterDrawerHTMLElement>, BroFilterDrawerHTMLElement> & {skin: string};
    }
  }
}
`},
    {file: 'skin.ts', language: 'ts', code: `// Once in the application, before its first drawer
import {defineTableBroFilterDrawerContainer} from '@table-bro/core';

defineTableBroFilterDrawerContainer();
`}
  ],
  solid: [
    {file: 'OrderFiltersForm.tsx', language: 'tsx', code: `import Button from '@suid/material/Button';
import TextField from '@suid/material/TextField';
import {createSignal} from 'solid-js';

import type {OrderFilters} from './orders';

export function OrderFiltersForm(props: {onFilters: (filters: OrderFilters) => void}) {
  const [from, setFrom] = createSignal('');
  const [to, setTo] = createSignal('');

  // A cleared field goes as an empty value
  function change(from: string, to: string) {
    setFrom(from);
    setTo(to);
    props.onFilters({priceFrom: from ? Number(from) : undefined, priceTo: to ? Number(to) : undefined});
  }

  return (
    <>
      <TextField fullWidth margin="dense" type="number" name="priceFrom" label="Price from" value={from()} onChange={(_, value) => change(value, to())} />
      <TextField fullWidth margin="dense" type="number" name="priceTo" label="Price to" value={to()} onChange={(_, value) => change(from(), value)} />
      <Button onClick={() => change('', '')}>Clear</Button>
    </>
  );
}
`, bootstrap: `import type {OrderFilters} from './orders';

export function OrderFiltersForm(props: {onFilters: (filters: OrderFilters) => void}) {
  let form!: HTMLFormElement;

  // A cleared field goes as an empty value
  function change() {
    const {priceFrom, priceTo} = Object.fromEntries(new FormData(form));

    props.onFilters({priceFrom: priceFrom ? Number(priceFrom) : undefined, priceTo: priceTo ? Number(priceTo) : undefined});
  }

  function clear() {
    form.reset();
    change();
  }

  return (
    <form ref={form} onInput={change}>
      <p><label>Price from <input type="number" name="priceFrom" class="form-control" /></label></p>
      <p><label>Price to <input type="number" name="priceTo" class="form-control" /></label></p>
      <button type="button" onClick={clear}>Clear</button>
    </form>
  );
}
`},
    {file: 'OrdersTable.tsx', language: 'tsx', code: `import {onMount} from 'solid-js';

import {dispatchAction, events, type TableBroHTMLElement} from '@table-bro/core';

import {OrderFiltersForm} from './OrderFiltersForm';
import {cols, conf, type OrderFilters, orders} from './orders';

export function OrdersTable() {
  let table!: TableBroHTMLElement;

  onMount(() => table.configure({cols, rows: orders, conf}));

  // Your filters go to the table
  const onFilters = (filters: OrderFilters) => dispatchAction(table, events.filtersFilterEvent, filters);

  return (
    <table-bro-filter-drawer-container skin="suid">
      <table-bro ref={table}></table-bro>
      <div slot="filters"><OrderFiltersForm onFilters={onFilters} /></div>
    </table-bro-filter-drawer-container>
  );
}
`},
    {file: 'orders.ts', language: 'ts', code: `import {type BroCol, type BroConfig, type BroFilters, type BroRow, events, matchesFilterCondition} from '@table-bro/core';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

/** The filters of the drawer: a cleared one is undefined. */
export type OrderFilters = BroFilters<Order, {
  priceFrom?: number;
  priceTo?: number;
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
  components: {
    toolbarMain: {
      buttons: [
        // The button that opens the drawer
        {buttonTitle: 'Filters', eventType: events.filtersToggleEvent, iconHTML: 'filter_list', buttonTooltip: 'Filters'}
      ]
    }
  },
  // Local mode: your rule for the rows. In the server mode the filters come in \`query.filter\` of the load event
  filtersTransform: (rows: Order[], filters: OrderFilters) => rows.filter(row => {
    return matchesFilterCondition(row.price, {gte: filters.priceFrom, lte: filters.priceTo});
  })
};
`},
    {file: 'elements.d.ts', language: 'ts', code: `// The element of the drawer in the JSX of Solid
import type {JSX} from 'solid-js';

import type {BroFilterDrawerHTMLElement} from '@table-bro/core';

declare module 'solid-js' {
  namespace JSX {
    interface IntrinsicElements {
      'table-bro-filter-drawer-container': JSX.HTMLAttributes<BroFilterDrawerHTMLElement> & {skin: string};
    }
  }
}
`},
    {file: 'skin.ts', language: 'ts', code: `// Once in the application, before its first drawer
import {defineTableBroFilterDrawerContainer} from '@table-bro/core';

defineTableBroFilterDrawerContainer();
`}
  ],
  svelte: [
    {file: 'OrderFiltersForm.svelte', language: 'svelte', code: `<script lang="ts">
  import {Button, TextField} from 'm3-svelte';

  import type {OrderFilters} from './orders';

  const {onFilters}: {onFilters: (filters: OrderFilters) => void} = $props();

  let from = $state('');
  let to = $state('');

  // A cleared field goes as an empty value
  const change = () => onFilters({priceFrom: from ? Number(from) : undefined, priceTo: to ? Number(to) : undefined});

  function clear() {
    from = '';
    to = '';
    change();
  }
</script>

<form style="display: grid; gap: 1rem" oninput={change}>
  <TextField label="Price from" name="priceFrom" inputmode="numeric" bind:value={from} />
  <TextField label="Price to" name="priceTo" inputmode="numeric" bind:value={to} />
  <Button variant="text" onclick={clear}>Clear</Button>
</form>
`, bootstrap: `<script lang="ts">
  import type {OrderFilters} from './orders';

  const {onFilters}: {onFilters: (filters: OrderFilters) => void} = $props();

  let from = $state<number | null>(null);
  let to = $state<number | null>(null);

  // A cleared field goes as an empty value
  const change = () => onFilters({priceFrom: from ?? undefined, priceTo: to ?? undefined});

  function clear() {
    from = null;
    to = null;
    change();
  }
</script>

<form oninput={change}>
  <p><label>Price from <input type="number" name="priceFrom" class="form-control" bind:value={from}></label></p>
  <p><label>Price to <input type="number" name="priceTo" class="form-control" bind:value={to}></label></p>
  <button type="button" onclick={clear}>Clear</button>
</form>
`},
    {file: 'OrdersTable.svelte', language: 'svelte', code: `<script lang="ts">
  import {onMount} from 'svelte';

  import {dispatchAction, events, type TableBroHTMLElement} from '@table-bro/core';

  import OrderFiltersForm from './OrderFiltersForm.svelte';
  import {cols, conf, type OrderFilters, orders} from './orders';

  let table: TableBroHTMLElement;

  onMount(() => table.configure({cols, rows: orders, conf}));

  // Your filters go to the table
  const onFilters = (filters: OrderFilters) => dispatchAction(table, events.filtersFilterEvent, filters);
</script>

<table-bro-filter-drawer-container skin="m3-svelte">
  <table-bro bind:this={table}></table-bro>
  <div slot="filters"><OrderFiltersForm {onFilters} /></div>
</table-bro-filter-drawer-container>
`},
    {file: 'orders.ts', language: 'ts', code: `import {type BroCol, type BroConfig, type BroFilters, type BroRow, events, matchesFilterCondition} from '@table-bro/core';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

/** The filters of the drawer: a cleared one is undefined. */
export type OrderFilters = BroFilters<Order, {
  priceFrom?: number;
  priceTo?: number;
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
  components: {
    toolbarMain: {
      buttons: [
        // The button that opens the drawer
        {buttonTitle: 'Filters', eventType: events.filtersToggleEvent, iconHTML: 'filter_list', buttonTooltip: 'Filters'}
      ]
    }
  },
  // Local mode: your rule for the rows. In the server mode the filters come in \`query.filter\` of the load event
  filtersTransform: (rows: Order[], filters: OrderFilters) => rows.filter(row => {
    return matchesFilterCondition(row.price, {gte: filters.priceFrom, lte: filters.priceTo});
  })
};
`},
    {file: 'skin.ts', language: 'ts', code: `// Once in the application, before its first drawer
import {defineTableBroFilterDrawerContainer} from '@table-bro/core';

defineTableBroFilterDrawerContainer();
`}
  ],
  vue: [
    {file: 'OrderFiltersForm.vue', language: 'vue', code: `<script setup lang="ts">
import {ref} from 'vue';
import {VBtn} from 'vuetify/components/VBtn';
import {VTextField} from 'vuetify/components/VTextField';

import type {OrderFilters} from './orders';

const emit = defineEmits<{filters: [filters: OrderFilters]}>();

const from = ref('');
const to = ref('');

// A cleared field goes as an empty value
const change = () => emit('filters', {priceFrom: from.value ? Number(from.value) : undefined, priceTo: to.value ? Number(to.value) : undefined});

function clear() {
  from.value = '';
  to.value = '';
  change();
}
</script>

<template>
  <VTextField type="number" name="priceFrom" label="Price from" v-model="from" @update:model-value="change" />
  <VTextField type="number" name="priceTo" label="Price to" v-model="to" @update:model-value="change" />
  <VBtn variant="text" @click="clear">Clear</VBtn>
</template>
`, bootstrap: `<script setup lang="ts">
import {ref} from 'vue';

import type {OrderFilters} from './orders';

const emit = defineEmits<{filters: [filters: OrderFilters]}>();

const from = ref('');
const to = ref('');

// A cleared field goes as an empty value
const change = () => emit('filters', {priceFrom: from.value ? Number(from.value) : undefined, priceTo: to.value ? Number(to.value) : undefined});

function clear() {
  from.value = '';
  to.value = '';
  change();
}
</script>

<template>
  <form @input="change">
    <p><label>Price from <input type="number" name="priceFrom" class="form-control" v-model="from"></label></p>
    <p><label>Price to <input type="number" name="priceTo" class="form-control" v-model="to"></label></p>
    <button type="button" @click="clear">Clear</button>
  </form>
</template>
`},
    {file: 'OrdersTable.vue', language: 'vue', code: `<script setup lang="ts">
import {onMounted, useTemplateRef} from 'vue';

import {dispatchAction, events, type TableBroHTMLElement} from '@table-bro/core';

import OrderFiltersForm from './OrderFiltersForm.vue';
import {cols, conf, type OrderFilters, orders} from './orders';

const table = useTemplateRef<TableBroHTMLElement>('table');

onMounted(() => table.value!.configure({cols, rows: orders, conf}));

// Your filters go to the table
const onFilters = (filters: OrderFilters) => dispatchAction(table.value!, events.filtersFilterEvent, filters);
</script>

<template>
  <table-bro-filter-drawer-container skin="vuetify">
    <table-bro ref="table"></table-bro>
    <div v-bind="{slot: 'filters'}"><OrderFiltersForm @filters="onFilters" /></div>
  </table-bro-filter-drawer-container>
</template>
`},
    {file: 'orders.ts', language: 'ts', code: `import {type BroCol, type BroConfig, type BroFilters, type BroRow, events, matchesFilterCondition} from '@table-bro/core';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

/** The filters of the drawer: a cleared one is undefined. */
export type OrderFilters = BroFilters<Order, {
  priceFrom?: number;
  priceTo?: number;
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
  components: {
    toolbarMain: {
      buttons: [
        // The button that opens the drawer
        {buttonTitle: 'Filters', eventType: events.filtersToggleEvent, iconHTML: 'filter_list', buttonTooltip: 'Filters'}
      ]
    }
  },
  // Local mode: your rule for the rows. In the server mode the filters come in \`query.filter\` of the load event
  filtersTransform: (rows: Order[], filters: OrderFilters) => rows.filter(row => {
    return matchesFilterCondition(row.price, {gte: filters.priceFrom, lte: filters.priceTo});
  })
};
`},
    {file: 'skin.ts', language: 'ts', code: `// Once in the application, before its first drawer
import {defineTableBroFilterDrawerContainer} from '@table-bro/core';

defineTableBroFilterDrawerContainer();
`}
  ],
  vanilla: [
    {file: 'order-filters-form.ts', language: 'ts', code: `import type {OrderFilters} from './orders';

/**
 * The form of the filters.
 * @param onFilters - gets the filters after each change
 */
export function orderFiltersForm(onFilters: (filters: OrderFilters) => void): HTMLFormElement {
  const form = document.createElement('form');

  form.innerHTML = \`
    <p><label>Price from <input type="number" name="priceFrom" class="form-control"></label></p>
    <p><label>Price to <input type="number" name="priceTo" class="form-control"></label></p>
    <button type="button">Clear</button>\`;

  // A cleared field goes as an empty value
  const change = () => {
    const {priceFrom, priceTo} = Object.fromEntries(new FormData(form));

    onFilters({priceFrom: priceFrom ? Number(priceFrom) : undefined, priceTo: priceTo ? Number(priceTo) : undefined});
  };

  form.addEventListener('input', change);
  form.querySelector('button')!.addEventListener('click', () => {
    form.reset();
    change();
  });

  return form;
}
`},
    {file: 'orders-table.ts', language: 'ts', code: `import {dispatchAction, events} from '@table-bro/core';

import {orderFiltersForm}   from './order-filters-form';
import {cols, conf, orders} from './orders';

const drawer = document.createElement('table-bro-filter-drawer-container');
const table = document.createElement('table-bro');
// Your filters go to the table
const form = orderFiltersForm(filters => dispatchAction(table, events.filtersFilterEvent, filters));

table.configure({cols, rows: orders, conf});
form.slot = 'filters';
drawer.setAttribute('skin', 'bs');
drawer.append(table, form);
document.body.append(drawer);
`},
    {file: 'orders.ts', language: 'ts', code: `import {type BroCol, type BroConfig, type BroFilters, type BroRow, events, matchesFilterCondition} from '@table-bro/core';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

/** The filters of the drawer: a cleared one is undefined. */
export type OrderFilters = BroFilters<Order, {
  priceFrom?: number;
  priceTo?: number;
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
  components: {
    toolbarMain: {
      buttons: [
        // The button that opens the drawer
        {buttonTitle: 'Filters', eventType: events.filtersToggleEvent}
      ]
    }
  },
  // Local mode: your rule for the rows. In the server mode the filters come in \`query.filter\` of the load event
  filtersTransform: (rows: Order[], filters: OrderFilters) => rows.filter(row => {
    return matchesFilterCondition(row.price, {gte: filters.priceFrom, lte: filters.priceTo});
  })
};
`},
    {file: 'skin.ts', language: 'ts', code: `// Once in the application, before its first drawer
import {defineTableBroFilterDrawerContainer} from '@table-bro/core';

defineTableBroFilterDrawerContainer();
`}
  ]
};
