import {ChangeDetectionStrategy, Component, signal, viewChild} from '@angular/core';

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

  // Input: the checkboxes and the buttons for the selected rows
  conf = signal<BroConfig<Order>>({
    skin: 'mat',
    toolbarTitle: 'Orders',
    rowSelection: true,
    components: {
      toolbarSelection: {
        buttons: [
          {buttonTitle: 'Delete', eventType: 'orders-delete', iconHTML: 'delete', buttonTooltip: 'Delete'}
        ]
      }
    }
  });

  private table = viewChild.required<TableBroNg<Order>>(TableBroNg);
  /** The orders before the last deletion, for Undo. */
  private previous: Order[] = [];

  // Output: the actions of the table and of your buttons
  onAction({action, data}: BroActionDetail<Order>) {
    if (action === 'bro-selection-change') {
      console.log('Selected orders', data?.rows);
    } else if (action === 'orders-delete' && data?.rows) {
      const deleted = new Set(data.rows.map(({id}) => id));

      this.previous = this.rows();
      // The deleted rows leave the selection by themselves
      this.rows.set(this.previous.filter(({id}) => !deleted.has(id)));
      this.table().showToast({text: `${deleted.size} deleted`, action: {buttonTitle: 'Undo', eventType: 'orders-restore'}});
    } else if (action === 'orders-restore') {
      this.rows.set(this.previous);
    }
  }
}
