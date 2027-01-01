import {type BroCol, type BroConfig, type BroRow, events} from '@table-bro/core';

import './order-details';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'},
  {
    title: '',
    name: 'details',
    component: {selector: 'bro-details-button', attrs: {title: 'Details', name: events.detailsToggleEvent}, event: 'action'}
  }
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57},
  {id: 3, description: 'Sleek Granite Lamp', price: 13}
];

export const conf: BroConfig<Order> = {
  skin: 'm3-svelte',
  rowDetailsComponent: 'bro-cell-details', // your Details-component as a Custom Element

  rowDetailsServer: true,
  rowDetailsProgressMode: 'determinate'
};
