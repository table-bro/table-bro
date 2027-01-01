import {type BroCol, type BroConfig, type BroFilters, type BroRow, events, matchesFilterCondition} from '@table-bro/core';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

/** The filters of the drawer: a cleared one is undefined. */
export type OrderFilters = BroFilters<Order, {
  priceFrom?: number;
  priceTo?: number;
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
  components: {
    toolbarMain: {
      buttons: [
        // The button that opens the drawer
        {buttonTitle: 'Filters', eventType: events.filtersToggleEvent, iconHTML: 'filter_list', buttonTooltip: 'Filters'}
      ]
    }
  },
  // Local mode: your rule for the rows. In the server mode the filters come in `query.filter` of the load event
  filtersTransform: (rows: Order[], filters: OrderFilters) => rows.filter(row => {
    return matchesFilterCondition(row.price, {gte: filters.priceFrom, lte: filters.priceTo});
  })
};
