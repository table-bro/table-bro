import type {BroCol, BroConfig, BroFilters, BroRow} from '@table-bro/core';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

/** Your filters, next to the search of the table. */
export type OrderFilters = BroFilters<Order, {
  price50Plus?: boolean;
}>;

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'}
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57},
  {id: 3, description: 'Sleek Granite Lamp', price: 13}
];

export const conf: BroConfig<Order> = {
  skin: 'm3-svelte',
  toolbarTitle: 'Orders',
  // Your rule for the rows by your filters
  filtersTransform: (rows: Order[], filters: OrderFilters) => rows.filter(row => !filters.price50Plus || row.price >= 50)
};
