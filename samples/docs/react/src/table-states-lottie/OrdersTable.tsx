import {useEffect, useRef} from 'react';

import type {TableBroHTMLElement} from '@table-bro/core';

import {loadOrders} from './api';
import {cols, conf} from './orders';

export function OrdersTable() {
  const table = useRef<TableBroHTMLElement>(null);

  useEffect(() => {
    const element = table.current!;

    // The table renders after the effects of React, which render the elements of the skin
    queueMicrotask(() => {
      // The table shows Loading until its rows come
      element.configure({cols, conf});
      loadOrders().then(rows => element.replaceRows(rows), () => element.setState('fail'));
    });
  }, []);

  return <table-bro ref={table}></table-bro>;
}
