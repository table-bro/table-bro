import {onMount} from 'solid-js';

import {dispatchAction, events, type TableBroHTMLElement} from '@table-bro/core';

import {OrderFiltersForm} from './OrderFiltersForm';
import {cols, conf, type OrderFilters, orders} from './orders';

export function OrdersTable() {
  let table!: TableBroHTMLElement;

  onMount(() => table.configure({cols, rows: orders, conf}));

  // Your filters go to the table
  const onFilters = (filters: OrderFilters) => dispatchAction(table, events.filtersFilterEvent, filters);

  return (
    <table-bro-filter-drawer-container skin="suid">
      <table-bro ref={table}></table-bro>
      <div slot="filters"><OrderFiltersForm onFilters={onFilters} /></div>
    </table-bro-filter-drawer-container>
  );
}
