import {ChangeDetectionStrategy, Component, signal} from '@angular/core';

import {TableBroFilterDrawerContainerNg}                             from '@table-bro/angular-material';
import {type BroCol, type BroConfig, events, matchesFilterCondition} from '@table-bro/core';

import {OrderFiltersComponent}    from './order-filters.component';
import type {Order, OrderFilters} from './orders';

@Component({
  selector: 'app-orders',
  template: `
    <table-bro-filter-drawer-container-ng [cols]="cols()" [rows]="rows()" [conf]="conf()"
                                          [filter]="filter()">
      <app-order-filters (changeFilters)="filter.set($event)"></app-order-filters>
    </table-bro-filter-drawer-container-ng>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TableBroFilterDrawerContainerNg,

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
    skin: 'mat',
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
  });

  filter = signal<OrderFilters | undefined>(undefined);
}
