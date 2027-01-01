import FormControlLabel from '@suid/material/FormControlLabel';
import Switch from '@suid/material/Switch';
import {onMount} from 'solid-js';

import {dispatchAction, events, type TableBroHTMLElement} from '@table-bro/core';

import {cols, conf, type OrderFilters, orders} from './orders';

export function OrdersTable() {
  let table!: TableBroHTMLElement;

  onMount(() => table.configure({cols, rows: orders, conf}));

  // Your filters go to the table
  function onPrice50Plus(price50Plus: boolean) {
    const filters: OrderFilters = {price50Plus};

    dispatchAction(table, events.filtersFilterEvent, filters);
  }

  return (
    <>
      <FormControlLabel label="Price $50+" control={<Switch onChange={(_, checked) => onPrice50Plus(checked)} />} />
      <table-bro ref={table}></table-bro>
    </>
  );
}
