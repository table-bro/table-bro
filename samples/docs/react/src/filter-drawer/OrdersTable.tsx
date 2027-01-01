import {useEffect, useRef} from 'react';

import {dispatchAction, events, type TableBroHTMLElement} from '@table-bro/core';

import {OrderFiltersForm} from './OrderFiltersForm';
import {cols, conf, type OrderFilters, orders} from './orders';

export function OrdersTable() {
  const table = useRef<TableBroHTMLElement>(null);

  useEffect(() => {
    // The table renders after the effects of React, which render the elements of the skin
    queueMicrotask(() => table.current!.configure({cols, rows: orders, conf}));
  }, []);

  // Your filters go to the table
  const onFilters = (filters: OrderFilters) => dispatchAction(table.current!, events.filtersFilterEvent, filters);

  return (
    <table-bro-filter-drawer-container skin="mui">
      <table-bro ref={table}></table-bro>
      <div slot="filters"><OrderFiltersForm onFilters={onFilters} /></div>
    </table-bro-filter-drawer-container>
  );
}
