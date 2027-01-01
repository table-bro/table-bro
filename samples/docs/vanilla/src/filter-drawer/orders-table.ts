import {dispatchAction, events} from '@table-bro/core';

import {orderFiltersForm}   from './order-filters-form';
import {cols, conf, orders} from './orders';

const drawer = document.createElement('table-bro-filter-drawer-container');
const table = document.createElement('table-bro');
// Your filters go to the table
const form = orderFiltersForm(filters => dispatchAction(table, events.filtersFilterEvent, filters));

table.configure({cols, rows: orders, conf});
form.slot = 'filters';
drawer.setAttribute('skin', 'bs');
drawer.append(table, form);
document.body.append(drawer);
