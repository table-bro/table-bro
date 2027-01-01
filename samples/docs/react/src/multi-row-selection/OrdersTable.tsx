import {useEffect, useRef} from 'react';

import type {BroActionDetail, TableBroHTMLElement} from '@table-bro/core';

import {cols, conf, type Order, orders} from './orders';

export function OrdersTable() {
  const table = useRef<TableBroHTMLElement>(null);

  useEffect(() => {
    const element = table.current!;
    let rows = orders;
    let previous = orders; // the orders before the last deletion, for Undo

    // Output: the actions of the table and of your buttons
    const onAction = ({detail: {action, data}}: CustomEvent<BroActionDetail<Order>>) => {
      if (action === 'bro-selection-change') {
        console.log('Selected orders', data?.rows);
      } else if (action === 'orders-delete' && data?.rows) {
        const deleted = new Set(data.rows.map(({id}) => id));

        previous = rows;
        // The deleted rows leave the selection by themselves
        rows = rows.filter(({id}) => !deleted.has(id));
        element.replaceRows(rows);
        element.showToast({text: `${deleted.size} deleted`, action: {buttonTitle: 'Undo', eventType: 'orders-restore'}});
      } else if (action === 'orders-restore') {
        rows = previous;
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
