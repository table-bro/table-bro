import {onMount} from 'solid-js';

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
      table.showToast({text: `${deleted.size} deleted`, action: {buttonTitle: 'Undo', eventType: 'orders-restore'}});
    } else if (action === 'orders-restore') {
      rows = previous;
      table.replaceRows(rows);
    }
  }

  return <table-bro ref={table} on:bro-action={onAction}></table-bro>;
}
