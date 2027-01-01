import {useEffect, useRef} from 'react';

import type {BroActionDetail, TableBroHTMLElement} from '@table-bro/core';

import {cols, conf, type Order, type OrderAction, orders} from './orders';

export function OrdersTable() {
  const table = useRef<TableBroHTMLElement>(null);

  useEffect(() => {
    const element = table.current!;
    let rows = orders;

    // Output: the actions of the table and of your menu
    const onAction = ({detail: {action, data}}: CustomEvent<BroActionDetail<Order, OrderAction>>) => {
      if (action === 'orders-copy' && data) {
        navigator.clipboard.writeText(data.row.description);
      } else if (action === 'orders-delete' && data?.rows) {
        const deleted = new Set(data.rows.map(({id}) => id));

        rows = rows.filter(({id}) => !deleted.has(id));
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
