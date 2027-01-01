import {useEffect, useRef} from 'react';

import type {BroActionDetail, TableBroHTMLElement} from '@table-bro/core';

import {deleteOrders, restoreOrders} from './api';
import {cols, conf, type Order, type OrderAction} from './orders';
import {orderQueries} from './queries';

export function OrdersTable() {
  const table = useRef<TableBroHTMLElement>(null);

  useEffect(() => {
    const element = table.current!;
    let deleted: number[] = []; // the ids of the last deletion, for Undo
    const queries = orderQueries(() => element);

    // Output: the actions of the table and of your buttons
    const onAction = async ({detail: {action, data}}: CustomEvent<BroActionDetail<Order, OrderAction>>) => {
      if (action === 'orders-delete' && data?.rows) {
        deleted = data.rows.map(({id}) => id);

        // The rows stay selected under the progress until the server has deleted them
        element.setState('refreshing');
        await deleteOrders(deleted);
        await queries.reload();
        element.selectRows([]);
        element.showToast({text: `${deleted.length} deleted`, action: {buttonTitle: 'Undo', eventType: 'orders-restore'}});
      } else if (action === 'orders-restore') {
        await restoreOrders(deleted);
        await queries.reload();
      } else if (action === 'bro-filters-server-loaded') {
        queries.load(data);
      }
    };

    // The table renders after the effects of React, which render the elements of the skin
    queueMicrotask(() => {
      element.configure({cols, conf});
      queries.load();
    });
    element.addEventListener('bro-action', onAction);

    return () => element.removeEventListener('bro-action', onAction);
  }, []);

  return <table-bro ref={table}></table-bro>;
}
