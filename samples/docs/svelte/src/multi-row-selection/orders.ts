import type {BroCol, BroConfig, BroRow} from '@table-bro/core';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'}
];

export const orders: Order[] = [
  {id: 1, description: 'Ergonomic Steel Chair', price: 80},
  {id: 2, description: 'Handcrafted Wooden Table', price: 57},
  {id: 3, description: 'Sleek Granite Lamp', price: 13}
];

// Input: the checkboxes and the buttons for the selected rows
export const conf: BroConfig<Order> = {
  skin: 'm3-svelte',
  toolbarTitle: 'Orders',
  rowSelection: true,
  components: {
    toolbarSelection: {
      buttons: [
        {buttonTitle: 'Delete', eventType: 'orders-delete', iconHTML: 'delete', buttonTooltip: 'Delete'}
      ]
    }
  }
};
