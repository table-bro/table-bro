import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import {useEffect, useRef} from 'react';

import {dispatchAction, events, type TableBroHTMLElement} from '@table-bro/core';

import {cols, conf, type OrderFilters, orders} from './orders';

export function OrdersTable() {
  const table = useRef<TableBroHTMLElement>(null);

  useEffect(() => {
    // The table renders after the effects of React, which render the elements of the skin
    queueMicrotask(() => table.current!.configure({cols, rows: orders, conf}));
  }, []);

  // Your filters go to the table
  function onPrice50Plus(price50Plus: boolean) {
    const filters: OrderFilters = {price50Plus};

    dispatchAction(table.current!, events.filtersFilterEvent, filters);
  }

  return (
    <>
      <FormControlLabel label="Price $50+" control={<Switch onChange={(_, checked) => onPrice50Plus(checked)} />} />
      <table-bro ref={table}></table-bro>
    </>
  );
}
