import {ChangeDetectionStrategy, Component, signal} from '@angular/core';

import {MatSlideToggle, type MatSlideToggleChange}  from '@angular/material/slide-toggle';
import {TableBroNg}                                 from '@table-bro/angular';
import type {BroCol, BroConfig, BroFilters, BroRow} from '@table-bro/core';

interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

/** Your filters, next to the search of the table. */
type OrderFilters = BroFilters<Order, {
  price50Plus?: boolean;
}>;

@Component({
  selector: 'app-orders',
  template: `
    <mat-slide-toggle (change)="onPrice50Plus($event)">Price $50+</mat-slide-toggle>

    <table-bro-ng [cols]="cols()" [rows]="rows()" [conf]="conf()"
                  [filter]="filter()"></table-bro-ng>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatSlideToggle,
    TableBroNg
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
    // Your rule for the rows by your filters
    filtersTransform: (rows: Order[], filters: OrderFilters) => rows.filter(row => !filters.price50Plus || row.price >= 50)
  });

  filter = signal<OrderFilters | undefined>(undefined);

  // The input gives your filters to the table
  onPrice50Plus({checked}: MatSlideToggleChange) {
    this.filter.set({price50Plus: checked});
  }
}
