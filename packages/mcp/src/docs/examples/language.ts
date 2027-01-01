// Written by npm run sync:docs-examples from samples/docs: change the files there
import type {BroDocExampleFiles} from '../examples.js';

/** The code of the example language in each framework. */
export const languageFiles: BroDocExampleFiles = {
  angular: [
    {file: 'language.ts', language: 'ts', code: `import {ChangeDetectionStrategy, Component, computed, inject, signal} from '@angular/core';

import {MatPaginatorIntl}               from '@angular/material/paginator';
import {TableBroNg}                     from '@table-bro/angular';
import {TableBroMatTagsTexts}           from '@table-bro/angular-material';
import type {BroCol, BroConfig, BroRow} from '@table-bro/core';

import {emptyTags, type Language, texts} from './texts';

interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
  tags: string[];
}

@Component({
  selector: 'app-orders',
  template: \`
    <button type="button" (click)="setLanguage(language() === 'en' ? 'de' : 'en')">{{ language() === 'en' ? 'Deutsch' : 'English' }}</button>

    <table-bro-ng [cols]="cols()" [rows]="rows()" [conf]="conf()"></table-bro-ng>\`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TableBroNg
  ]
})
export class OrdersComponent {
  language = signal<Language>('en');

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

  // A new language is a new config: the table renders anew with the same columns and rows
  conf = computed<BroConfig<Order>>(() => ({
    skin: 'mat',
    toolbarTitle: 'Orders',
    texts: texts[this.language()]
  }));

  private paginatorIntl = inject(MatPaginatorIntl);
  private tagsTexts = inject(TableBroMatTagsTexts);

  setLanguage(language: Language) {
    this.language.set(language);
    this.tagsTexts.empty.set(emptyTags[language]);

    // The paginator of Angular Material has texts of its own, with the names of the ones of the table
    Object.assign(this.paginatorIntl, texts[language].paginator);
    this.paginatorIntl.changes.next();
  }
}
`, bootstrap: `import {ChangeDetectionStrategy, Component, computed, signal} from '@angular/core';

import {TableBroNg}                     from '@table-bro/angular';
import {setTagsTexts}                   from '@table-bro/bootstrap';
import type {BroCol, BroConfig, BroRow} from '@table-bro/core';

import {emptyTags, type Language, texts} from './texts';

interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
  tags: string[];
}

@Component({
  selector: 'app-orders',
  template: \`
    <button type="button" (click)="setLanguage(language() === 'en' ? 'de' : 'en')">{{ language() === 'en' ? 'Deutsch' : 'English' }}</button>

    <table-bro-ng [cols]="cols()" [rows]="rows()" [conf]="conf()"></table-bro-ng>\`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TableBroNg
  ]
})
export class OrdersComponent {
  language = signal<Language>('en');

  cols = signal<BroCol<Order>[]>([
    {title: 'Description', name: 'description'},
    {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'},
    {title: 'Tags', name: 'tags', component: {selector: 'bro-bs-tags'}}
  ]);

  rows = signal<Order[]>([
    {id: 1, description: 'Ergonomic Steel Chair', price: 80, tags: ['Steel', 'Office']},
    {id: 2, description: 'Handcrafted Wooden Table', price: 57, tags: []},
    {id: 3, description: 'Sleek Granite Lamp', price: 13, tags: ['Granite']}
  ]);

  // A new language is a new config: the table renders anew with the same columns and rows
  conf = computed<BroConfig<Order>>(() => ({
    skin: 'bs',
    toolbarTitle: 'Orders',
    texts: texts[this.language()]
  }));

  setLanguage(language: Language) {
    this.language.set(language);
    setTagsTexts({empty: emptyTags[language]});
  }
}
`},
    {file: 'texts.ts', language: 'ts', code: `import type {BroTextsConfig} from '@table-bro/core';

export type Language = 'en' | 'de';

/** The texts of the table in the languages of your application: a text without a translation here is English. */
export const texts: Record<Language, BroTextsConfig> = {
  en: {
    rowCounterTitle: 'No',
    paginator: {
      itemsPerPageLabel: 'Items per page:',
      getRangeLabel: (page, pageSize, length) => \`\${page * pageSize + 1} – \${Math.min((page + 1) * pageSize, length)} of \${length}\`
    },
    toolbarMain: {search: 'Search'}
  },
  de: {
    rowCounterTitle: 'Nr.',
    paginator: {
      itemsPerPageLabel: 'Zeilen pro Seite:',
      getRangeLabel: (page, pageSize, length) => \`\${page * pageSize + 1} – \${Math.min((page + 1) * pageSize, length)} von \${length}\`
    },
    toolbarMain: {search: 'Suche'}
  }
};

/** The text of a cell of tags without items. */
export const emptyTags: Record<Language, string> = {en: 'No tags', de: 'Keine Tags'};
`},
    {file: 'app.config.ts', language: 'ts', code: `import type {ApplicationConfig} from '@angular/core';

import {provideTableBroMatSkin, withTags} from '@table-bro/angular-material';

export const appConfig: ApplicationConfig = {
  providers: [
    provideTableBroMatSkin(withTags({texts: {empty: 'No tags'}}))
  ]
};
`}
  ],
  react: [
    {file: 'OrdersTable.tsx', language: 'tsx', code: `import {useEffect, useRef, useState} from 'react';

import type {TableBroHTMLElement} from '@table-bro/core';
import {setTagsTexts} from '@table-bro/react-mui';

import {cols, conf, orders} from './orders';
import {emptyTags, type Language, texts} from './texts';

export function OrdersTable() {
  const table = useRef<TableBroHTMLElement>(null);
  const [language, setLanguage] = useState<Language>('en');

  // A new language is a new config: the table renders anew with the same columns and rows
  useEffect(() => {
    const element = table.current!;

    setTagsTexts({empty: emptyTags[language]});
    // The table renders after the effects of React, which render the elements of the skin
    queueMicrotask(() => element.configure({cols, rows: orders, conf: {...conf, texts: texts[language]}}));
  }, [language]);

  return (
    <>
      <button type="button" onClick={() => setLanguage(language === 'en' ? 'de' : 'en')}>{language === 'en' ? 'Deutsch' : 'English'}</button>
      <table-bro ref={table}></table-bro>
    </>
  );
}
`},
    {file: 'texts.ts', language: 'ts', code: `import type {BroTextsConfig} from '@table-bro/core';

export type Language = 'en' | 'de';

/** The texts of the table in the languages of your application: a text without a translation here is English. */
export const texts: Record<Language, BroTextsConfig> = {
  en: {
    rowCounterTitle: 'No',
    paginator: {
      itemsPerPageLabel: 'Items per page:',
      getRangeLabel: (page, pageSize, length) => \`\${page * pageSize + 1} – \${Math.min((page + 1) * pageSize, length)} of \${length}\`
    },
    toolbarMain: {search: 'Search'}
  },
  de: {
    rowCounterTitle: 'Nr.',
    paginator: {
      itemsPerPageLabel: 'Zeilen pro Seite:',
      getRangeLabel: (page, pageSize, length) => \`\${page * pageSize + 1} – \${Math.min((page + 1) * pageSize, length)} von \${length}\`
    },
    toolbarMain: {search: 'Suche'}
  }
};

/** The text of a cell of tags without items. */
export const emptyTags: Record<Language, string> = {en: 'No tags', de: 'Keine Tags'};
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
  skin: 'mui',
  toolbarTitle: 'Orders'
};
`},
    {file: 'skin.ts', language: 'ts', code: `// Once in the application, before its first table: the tags of the skin, with the text of a cell without items
import {withTags} from '@table-bro/react-mui';

withTags({texts: {empty: 'No tags'}});
`}
  ],
  solid: [
    {file: 'OrdersTable.tsx', language: 'tsx', code: `import {createEffect, createSignal} from 'solid-js';

import type {TableBroHTMLElement} from '@table-bro/core';
import {setTagsTexts} from '@table-bro/solid-suid';

import {cols, conf, orders} from './orders';
import {emptyTags, type Language, texts} from './texts';

export function OrdersTable() {
  let table!: TableBroHTMLElement;
  const [language, setLanguage] = createSignal<Language>('en');

  // A new language is a new config: the table renders anew with the same columns and rows
  createEffect(() => {
    setTagsTexts({empty: emptyTags[language()]});
    table.configure({cols, rows: orders, conf: {...conf, texts: texts[language()]}});
  });

  return (
    <>
      <button type="button" onClick={() => setLanguage(language() === 'en' ? 'de' : 'en')}>{language() === 'en' ? 'Deutsch' : 'English'}</button>
      <table-bro ref={table}></table-bro>
    </>
  );
}
`},
    {file: 'texts.ts', language: 'ts', code: `import type {BroTextsConfig} from '@table-bro/core';

export type Language = 'en' | 'de';

/** The texts of the table in the languages of your application: a text without a translation here is English. */
export const texts: Record<Language, BroTextsConfig> = {
  en: {
    rowCounterTitle: 'No',
    paginator: {
      itemsPerPageLabel: 'Items per page:',
      getRangeLabel: (page, pageSize, length) => \`\${page * pageSize + 1} – \${Math.min((page + 1) * pageSize, length)} of \${length}\`
    },
    toolbarMain: {search: 'Search'}
  },
  de: {
    rowCounterTitle: 'Nr.',
    paginator: {
      itemsPerPageLabel: 'Zeilen pro Seite:',
      getRangeLabel: (page, pageSize, length) => \`\${page * pageSize + 1} – \${Math.min((page + 1) * pageSize, length)} von \${length}\`
    },
    toolbarMain: {search: 'Suche'}
  }
};

/** The text of a cell of tags without items. */
export const emptyTags: Record<Language, string> = {en: 'No tags', de: 'Keine Tags'};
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
  skin: 'suid',
  toolbarTitle: 'Orders'
};
`},
    {file: 'skin.ts', language: 'ts', code: `// Once in the application, before its first table: the tags of the skin, with the text of a cell without items
import {withTags} from '@table-bro/solid-suid';

withTags({texts: {empty: 'No tags'}});
`}
  ],
  svelte: [
    {file: 'OrdersTable.svelte', language: 'svelte', code: `<script lang="ts">
  import type {TableBroHTMLElement} from '@table-bro/core';
  import {setTagsTexts} from '@table-bro/svelte-m3';

  import {cols, conf, orders} from './orders';
  import {emptyTags, type Language, texts} from './texts';

  let table: TableBroHTMLElement;
  let language = $state<Language>('en');

  // A new language is a new config: the table renders anew with the same columns and rows
  $effect(() => {
    setTagsTexts({empty: emptyTags[language]});
    table.configure({cols, rows: orders, conf: {...conf, texts: texts[language]}});
  });
</script>

<button type="button" onclick={() => language = (language === 'en') ? 'de' : 'en'}>{language === 'en' ? 'Deutsch' : 'English'}</button>
<table-bro bind:this={table}></table-bro>
`},
    {file: 'texts.ts', language: 'ts', code: `import type {BroTextsConfig} from '@table-bro/core';

export type Language = 'en' | 'de';

/** The texts of the table in the languages of your application: a text without a translation here is English. */
export const texts: Record<Language, BroTextsConfig> = {
  en: {
    rowCounterTitle: 'No',
    paginator: {
      itemsPerPageLabel: 'Items per page:',
      getRangeLabel: (page, pageSize, length) => \`\${page * pageSize + 1} – \${Math.min((page + 1) * pageSize, length)} of \${length}\`
    },
    toolbarMain: {search: 'Search'}
  },
  de: {
    rowCounterTitle: 'Nr.',
    paginator: {
      itemsPerPageLabel: 'Zeilen pro Seite:',
      getRangeLabel: (page, pageSize, length) => \`\${page * pageSize + 1} – \${Math.min((page + 1) * pageSize, length)} von \${length}\`
    },
    toolbarMain: {search: 'Suche'}
  }
};

/** The text of a cell of tags without items. */
export const emptyTags: Record<Language, string> = {en: 'No tags', de: 'Keine Tags'};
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
  skin: 'm3-svelte',
  toolbarTitle: 'Orders'
};
`},
    {file: 'skin.ts', language: 'ts', code: `// Once in the application, before its first table: the tags of the skin, with the text of a cell without items
import {withTags} from '@table-bro/svelte-m3';

withTags({texts: {empty: 'No tags'}});
`}
  ],
  vue: [
    {file: 'OrdersTable.vue', language: 'vue', code: `<script setup lang="ts">
import {onMounted, ref, useTemplateRef, watch} from 'vue';

import type {TableBroHTMLElement} from '@table-bro/core';
import {setTagsTexts} from '@table-bro/vue-vuetify';

import {cols, conf, orders} from './orders';
import {emptyTags, type Language, texts} from './texts';

const table = useTemplateRef<TableBroHTMLElement>('table');
const language = ref<Language>('en');

onMounted(render);
watch(language, render);

// A new language is a new config: the table renders anew with the same columns and rows
function render() {
  setTagsTexts({empty: emptyTags[language.value]});
  table.value!.configure({cols, rows: orders, conf: {...conf, texts: texts[language.value]}});
}
</script>

<template>
  <button type="button" @click="language = (language === 'en') ? 'de' : 'en'">{{ language === 'en' ? 'Deutsch' : 'English' }}</button>
  <table-bro ref="table"></table-bro>
</template>
`},
    {file: 'texts.ts', language: 'ts', code: `import type {BroTextsConfig} from '@table-bro/core';

export type Language = 'en' | 'de';

/** The texts of the table in the languages of your application: a text without a translation here is English. */
export const texts: Record<Language, BroTextsConfig> = {
  en: {
    rowCounterTitle: 'No',
    paginator: {
      itemsPerPageLabel: 'Items per page:',
      getRangeLabel: (page, pageSize, length) => \`\${page * pageSize + 1} – \${Math.min((page + 1) * pageSize, length)} of \${length}\`
    },
    toolbarMain: {search: 'Search'}
  },
  de: {
    rowCounterTitle: 'Nr.',
    paginator: {
      itemsPerPageLabel: 'Zeilen pro Seite:',
      getRangeLabel: (page, pageSize, length) => \`\${page * pageSize + 1} – \${Math.min((page + 1) * pageSize, length)} von \${length}\`
    },
    toolbarMain: {search: 'Suche'}
  }
};

/** The text of a cell of tags without items. */
export const emptyTags: Record<Language, string> = {en: 'No tags', de: 'Keine Tags'};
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
  skin: 'vuetify',
  toolbarTitle: 'Orders'
};
`},
    {file: 'skin.ts', language: 'ts', code: `// Once in the application, before its first table: the tags of the skin, with the text of a cell without items
import {withTags} from '@table-bro/vue-vuetify';

withTags({texts: {empty: 'No tags'}});
`}
  ],
  vanilla: [
    {file: 'orders-table.ts', language: 'ts', code: `import {setTagsTexts} from '@table-bro/bootstrap';

import {cols, conf, orders}              from './orders';
import {emptyTags, type Language, texts} from './texts';

const table = document.createElement('table-bro');
const button = document.createElement('button');

button.type = 'button';
button.addEventListener('click', () => setLanguage(button.textContent === 'Deutsch' ? 'de' : 'en'));
document.body.append(button, table);
setLanguage('en');

// A new language is a new config: the table renders anew with the same columns and rows
function setLanguage(language: Language) {
  setTagsTexts({empty: emptyTags[language]});
  table.configure({cols, rows: orders, conf: {...conf, texts: texts[language]}});
  button.textContent = (language === 'en') ? 'Deutsch' : 'English';
}
`},
    {file: 'texts.ts', language: 'ts', code: `import type {BroTextsConfig} from '@table-bro/core';

export type Language = 'en' | 'de';

/** The texts of the table in the languages of your application: a text without a translation here is English. */
export const texts: Record<Language, BroTextsConfig> = {
  en: {
    rowCounterTitle: 'No',
    paginator: {
      itemsPerPageLabel: 'Items per page:',
      getRangeLabel: (page, pageSize, length) => \`\${page * pageSize + 1} – \${Math.min((page + 1) * pageSize, length)} of \${length}\`
    },
    toolbarMain: {search: 'Search'}
  },
  de: {
    rowCounterTitle: 'Nr.',
    paginator: {
      itemsPerPageLabel: 'Zeilen pro Seite:',
      getRangeLabel: (page, pageSize, length) => \`\${page * pageSize + 1} – \${Math.min((page + 1) * pageSize, length)} von \${length}\`
    },
    toolbarMain: {search: 'Suche'}
  }
};

/** The text of a cell of tags without items. */
export const emptyTags: Record<Language, string> = {en: 'No tags', de: 'Keine Tags'};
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
  skin: 'bs',
  toolbarTitle: 'Orders'
};
`},
    {file: 'skin.ts', language: 'ts', code: `// Once in the application, before its first table: the tags of the skin, with the text of a cell without items
import {withTags} from '@table-bro/bootstrap';

withTags({texts: {empty: 'No tags'}});
`}
  ]
};
