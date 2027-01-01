import {onMount} from 'solid-js';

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
      navigator.clipboard.writeText(rows.map(({description}) => description).join('\n'));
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
