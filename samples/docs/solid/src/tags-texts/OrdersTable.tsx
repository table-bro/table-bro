import {onMount} from 'solid-js';

import type {TableBroHTMLElement} from '@table-bro/core';

import {cols, conf, orders} from './orders';

export function OrdersTable() {
  let table!: TableBroHTMLElement;

  onMount(() => table.configure({cols, rows: orders, conf}));

  return <table-bro ref={table}></table-bro>;
}
