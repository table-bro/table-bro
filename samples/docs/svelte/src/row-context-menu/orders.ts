import type {BroCol, BroConfig, BroRow} from '@table-bro/core';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

/** The actions of your buttons and menus. */
export type OrderAction = 'orders-copy' | 'orders-delete';

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'}
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57},
  {id: 3, description: 'Sleek Granite Lamp', price: 13}
];

// Input: the items of the menu, for one row or for all the selected ones
export const conf: BroConfig<Order> = {
  skin: 'm3-svelte',
  toolbarTitle: 'Orders',
  rowSelection: true,
  rowContextMenu: {
    options: ({rows}) => [
      {value: 'orders-copy', title: 'Copy description', iconHTML: 'content_copy', disabled: rows.length > 1},
      {divider: true},
      {value: 'orders-delete', title: rows.length > 1 ? `Delete ${rows.length}` : 'Delete', iconHTML: 'delete'}
    ]
  }
};
