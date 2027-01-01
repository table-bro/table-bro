import {dispatchAction, events} from '@table-bro/core';

import {cols, conf, type OrderFilters, orders} from './orders';

const table = document.createElement('table-bro');
const label = document.createElement('label');

label.innerHTML = '<input type="checkbox" role="switch" name="price50Plus"> Price $50+';
label.querySelector('input')!.addEventListener('change', onPrice50Plus);
table.configure({cols, rows: orders, conf});
document.body.append(label, table);

// Your filters go to the table
function onPrice50Plus(this: HTMLInputElement) {
  const filters: OrderFilters = {price50Plus: this.checked};

  dispatchAction(table, events.filtersFilterEvent, filters);
}
