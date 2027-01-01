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

  // Input: the items of the menu, for one row or for all the selected ones
  conf = signal<BroConfig<Order>>({
    skin: 'mat',
    toolbarTitle: 'Orders',
    rowSelection: true,
    rowContextMenu: {
      options: ({rows}) => [
        {value: 'orders-copy', title: 'Copy description', iconHTML: 'content_copy', disabled: rows.length > 1},
        {divider: true},
        {value: 'orders-delete', title: rows.length > 1 ? `Delete ${rows.length}` : 'Delete', iconHTML: 'delete'}
      ]
    }
  });

  // Output: the chosen item, with the row of the click and all the rows of the action
  onAction({action, data}: BroActionDetail<Order>) {
    if (action === 'orders-copy' && data) {
      navigator.clipboard.writeText(data.row.description);
    } else if (action === 'orders-delete' && data?.rows) {
      const deleted = new Set(data.rows.map(({id}) => id));

      this.rows.update(rows => rows.filter(({id}) => !deleted.has(id)));
    }
  }
}
