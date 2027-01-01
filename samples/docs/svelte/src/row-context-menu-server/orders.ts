import type {BroCol, BroConfig, BroRow} from '@table-bro/core';

export interface Order extends BroRow {
  id: number; // the server mode needs it: the table knows a row of a new answer by its id
  description: string;
  price: number;
}

/** The actions of your buttons and menus. */
export type OrderAction = 'orders-delete' | 'orders-restore';

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'}
];

// Input: the checkboxes, and the menu for one row or for all the selected ones
export const conf: BroConfig<Order> = {
  skin: 'm3-svelte',
  toolbarTitle: 'Orders',
  server: true,
  pageSize: 5,
  rowSelection: true,
  rowContextMenu: {
    options: ({rows}) => [
      {value: 'orders-delete', title: rows.length > 1 ? `Delete ${rows.length}` : 'Delete', iconHTML: 'delete'}
    ]
  }
};
