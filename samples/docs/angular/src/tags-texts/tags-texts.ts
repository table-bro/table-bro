import {ChangeDetectionStrategy, Component, signal} from '@angular/core';

import {TableBroNg}                     from '@table-bro/angular';
import type {BroCol, BroConfig, BroRow} from '@table-bro/core';

interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
  tags: string[];
}

@Component({
  selector: 'app-orders',
  template: `
    <table-bro-ng [cols]="cols()" [rows]="rows()" [conf]="conf()"></table-bro-ng>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TableBroNg
  ]
})
export class OrdersComponent {
  cols = signal<BroCol<Order>[]>([
    {title: 'Description', name: 'description'},
    {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'},
    {title: 'Tags', name: 'tags', component: {selector: 'bro-mat-tags'}}
  ]);

  rows = signal<Order[]>([
    {id: 1, description: 'Ergonomic Steel Chair', price: 80, tags: ['Steel', 'Office']},
    {id: 2, description: 'Handcrafted Wooden Table', price: 57, tags: []},
    {id: 3, description: 'Sleek Granite Lamp', price: 13, tags: ['Granite']}
  ]);

  conf = signal<BroConfig<Order>>({
    skin: 'mat'
  });
}
