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

// Input: the checkboxes and the buttons for the selected rows
export const conf: BroConfig<Order> = {
  skin: 'm3-svelte',
  toolbarTitle: 'Orders',
  server: true,
  pageSize: 5,
  rowSelection: true,
  components: {
    toolbarSelection: {
      buttons: [
        {buttonTitle: 'Delete', eventType: 'orders-delete', iconHTML: 'delete', buttonTooltip: 'Delete'}
      ]
    }
  }
};
