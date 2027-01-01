import type {BroCol, BroConfig, BroRow} from '@table-bro/core';

import './bro-cell-switch';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
  paid: boolean;
}

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'},
  {title: 'Paid', name: 'paid', component: {selector: 'bro-cell-switch'}}
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80, paid: true},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57, paid: false},
  {id: 3, description: 'Sleek Granite Lamp', price: 13, paid: true}
];

export const conf: BroConfig<Order> = {
  skin: 'm3-svelte'
};
