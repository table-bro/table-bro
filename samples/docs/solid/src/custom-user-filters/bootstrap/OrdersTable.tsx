import {onMount} from 'solid-js';

import {dispatchAction, events, type TableBroHTMLElement} from '@table-bro/core';

import {cols, conf, type OrderFilters, orders} from '../orders';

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
      <label><input type="checkbox" role="switch" onChange={({currentTarget}) => onPrice50Plus(currentTarget.checked)} /> Price $50+</label>
      <table-bro ref={table}></table-bro>
    </>
  );
}
