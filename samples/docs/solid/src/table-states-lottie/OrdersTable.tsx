import {onMount} from 'solid-js';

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
