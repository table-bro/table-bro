import {ChangeDetectionStrategy, Component, CUSTOM_ELEMENTS_SCHEMA, signal} from '@angular/core';

import {TableBroNg}                                                  from '@table-bro/angular';
import {type BroCol, type BroConfig, events, matchesFilterCondition} from '@table-bro/core';

import type {Order, OrderFilters} from '../orders';
import {OrderFiltersComponent}    from './order-filters.component';

@Component({
  selector: 'app-orders',
  template: `
    <table-bro-filter-drawer-container skin="bs">
      <table-bro-ng [cols]="cols()" [rows]="rows()" [conf]="conf()"
                    [filter]="filter()"></table-bro-ng>
      <app-order-filters slot="filters" (changeFilters)="filter.set($event)"></app-order-filters>
    </table-bro-filter-drawer-container>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // The container of the drawer is an element of the core
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [
    TableBroNg,

    OrderFiltersComponent
  ]
})
export class OrdersComponent {
  cols = signal<BroCol<Order>[]>([
    {title: 'Description', name: 'description'},
    {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'}
  ]);

  rows = signal<Order[]>([
    {id: 1, description: 'Ergonomic Steel Chair', price: 80},
    {id: 2, description: 'Handcrafted Wooden Table', price: 57},
    {id: 3, description: 'Sleek Granite Lamp', price: 13}
  ]);

  conf = signal<BroConfig<Order>>({
    skin: 'bs',
    toolbarTitle: 'Orders',
    components: {
      toolbarMain: {
        buttons: [
          // The button that opens the drawer
          {buttonTitle: 'Filters', eventType: events.filtersToggleEvent}
        ]
      }
    },
    // Local mode: your rule for the rows. In the server mode the filters come in `query.filter` of the load event
    filtersTransform: (rows: Order[], filters: OrderFilters) => rows.filter(row => {
      return matchesFilterCondition(row.price, {gte: filters.priceFrom, lte: filters.priceTo});
    })
  });

  filter = signal<OrderFilters | undefined>(undefined);
}
