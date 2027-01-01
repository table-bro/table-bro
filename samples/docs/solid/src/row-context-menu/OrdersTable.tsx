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

  // Output: the actions of the table and of your menu
  function onAction({detail: {action, data}}: CustomEvent<BroActionDetail<Order, OrderAction>>) {
    if (action === 'orders-copy' && data) {
      navigator.clipboard.writeText(data.row.description);
    } else if (action === 'orders-delete' && data?.rows) {
      const deleted = new Set(data.rows.map(({id}) => id));

      rows = rows.filter(({id}) => !deleted.has(id));
      table.replaceRows(rows);
    }
  }

  return <table-bro ref={table}></table-bro>;
}
