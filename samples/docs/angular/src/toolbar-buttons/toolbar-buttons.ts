import {ChangeDetectionStrategy, Component, signal} from '@angular/core';

import {TableBroNg}                                      from '@table-bro/angular';
import type {BroActionDetail, BroCol, BroConfig, BroRow} from '@table-bro/core';

interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

@Component({
  selector: 'app-orders',
  template: `
    <table-bro-ng [cols]="cols()" [rows]="rows()" [conf]="conf()"
                  (action)="onAction($event)"></table-bro-ng>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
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
  });

  // Output: the actions of the table, of your buttons and of your menu
  onAction({action}: BroActionDetail<Order>) {
    if (action === 'orders-copy') {
      navigator.clipboard.writeText(this.rows().map(({description}) => description).join('\n'));
    } else if (action === 'orders-discount') {
      this.rows.update(rows => rows.map(row => ({...row, price: row.price - 1})));
    } else if (action === 'orders-clear') {
      this.rows.set([]);
    }
  }
}
