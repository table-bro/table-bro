import type {BroActionDetail} from '@table-bro/core';

import {cols, conf, type Order, type OrderAction, orders} from './orders';

const table = document.createElement('table-bro');
let rows = orders;

table.configure({cols, rows, conf});
table.addEventListener('bro-action', onAction);
document.body.append(table);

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
