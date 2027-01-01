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
  skin: 'm3-svelte',
  toolbarTitle: 'Orders',
  components: {
    toolbarMain: {
      buttons: [
        // A button sends its eventType, in this skin it is an icon with a tooltip
        {buttonTitle: 'Copy', eventType: 'orders-copy', iconHTML: 'content_copy', buttonTooltip: 'Copy the descriptions'},
        // A menu: an item sends its value
        {
          buttonTitle: 'More',
          mode: 'navbar-dropdown',
          buttonTooltip: 'More actions',
          options: [
            {value: 'orders-discount', title: 'Discount of $1', iconHTML: 'percent'},
            {divider: true},
            {value: 'orders-clear', title: 'Clear', iconHTML: 'delete'}
          ]
        }
      ]
    }
  }
};
