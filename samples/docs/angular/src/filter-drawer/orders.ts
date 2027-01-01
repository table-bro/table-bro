import type {BroFilters, BroRow} from '@table-bro/core';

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
