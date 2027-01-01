import type {BroCol, BroConfig, BroRow} from '@table-bro/core';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
  tags: string[];
}

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'},
  {title: 'Tags', name: 'tags', component: {selector: 'bro-m3-svelte-tags'}}
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80, tags: ['Steel', 'Office']},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57, tags: []},
  {id: 3, description: 'Sleek Granite Lamp', price: 13, tags: ['Granite']}
];

export const conf: BroConfig<Order> = {
  skin: 'm3-svelte',
  toolbarTitle: 'Orders'
};
