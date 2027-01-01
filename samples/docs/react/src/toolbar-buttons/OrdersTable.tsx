import {useEffect, useRef} from 'react';

import type {BroActionDetail, TableBroHTMLElement} from '@table-bro/core';

import {cols, conf, type Order, type OrderAction, orders} from './orders';

export function OrdersTable() {
  const table = useRef<TableBroHTMLElement>(null);

  useEffect(() => {
    const element = table.current!;
    let rows = orders;

    // Output: the actions of the table, of your buttons and of your menu
    const onAction = ({detail: {action}}: CustomEvent<BroActionDetail<Order, OrderAction>>) => {
      if (action === 'orders-copy') {
        navigator.clipboard.writeText(rows.map(({description}) => description).join('\n'));
      } else if (action === 'orders-discount') {
        rows = rows.map(row => ({...row, price: row.price - 1}));
        element.replaceRows(rows);
      } else if (action === 'orders-clear') {
        rows = [];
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
