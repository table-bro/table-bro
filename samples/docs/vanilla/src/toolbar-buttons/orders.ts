import type {BroCol, BroConfig, BroRow} from '@table-bro/core';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

/** The actions of your buttons and menus. */
export type OrderAction = 'orders-copy' | 'orders-discount' | 'orders-clear';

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
  skin: 'bs',
  toolbarTitle: 'Orders',
  components: {
    toolbarMain: {
      buttons: [
        // A button sends its eventType
        {buttonTitle: 'Copy', eventType: 'orders-copy'},
        // A menu: an item sends its value
        {
          buttonTitle: 'More',
          mode: 'navbar-dropdown',
          options: [
            {value: 'orders-discount', title: 'Discount of $1'},
            {divider: true},
            {value: 'orders-clear', title: 'Clear'}
          ]
        }
      ]
    }
  }
};
